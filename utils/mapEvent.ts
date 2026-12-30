export type EventItem = {
  id: string;
  title: string;
  createdBy?: string | null;
  city: string;
  dateLabel: string;
  month: string;
  time: string;
  category: string;
  image: string;
};

export type RawEvent = {
  event_id: string;
  event_name: string;
  event_date: string;
  event_venue: string;
  event_image_path: string | null;
  event_image_url: string | null;
  event_link: string;
  slug: string;
  total_sellers: number;
  total_buyers: number;
  total_transactions: number;
  lowest_price: number | null;
  highest_price: number | null;
  avg_price: number | null;
  newest_listing_at: string;
  city: string | null;
  distance_km: number | null;
  category: string;
  createdBy: string | null;
};

const DAYS = ['Ned', 'Pon', 'Tor', 'Sre', 'Čet', 'Pet', 'Sob'];
const MONTHS = ['Januar', 'Februar', 'Marec', 'April', 'Maj', 'Junij', 'Julij', 'Avgust', 'September', 'Oktober', 'November', 'December'];

export function ljubljanaParts(iso: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Ljubljana',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const year = get('year');
  const month = get('month') - 1;
  const day = get('day');
  const hour = get('hour') % 24;
  const minute = get('minute');
  const weekday = new Date(Date.UTC(year, month, day)).getUTCDay();
  return { year, month, day, hour, minute, weekday };
}

export function ljubljanaToISO(date: string, time: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const p = ljubljanaParts(new Date(guess).toISOString());
  const shown = Date.UTC(p.year, p.month, p.day, p.hour, p.minute);
  return new Date(guess - (shown - guess)).toISOString();
}

export function mapEvent(e: RawEvent): EventItem {
  const d = ljubljanaParts(e.event_date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    id: e.event_id,
    title: e.event_name.trim(),
    createdBy: e.createdBy,
    city: e.city ?? '',
    dateLabel: `${DAYS[d.weekday]}., ${d.day}. ${d.month + 1}. ${String(d.year).slice(-2)}`,
    month: `${MONTHS[d.month]} ${d.year}`,
    time: `${pad(d.hour)}:${pad(d.minute)}`,
    category: e.category,
    image: e.event_image_url ?? '',
  };
}
