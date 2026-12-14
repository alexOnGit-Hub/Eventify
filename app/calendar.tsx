import { router } from "expo-router";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GREY, styles } from "../styles/calendar.styles";
import { mapEvent, type RawEvent } from "../utils/mapEvent";
import { supabase } from "../utils/supabase";

const WEEKDAYS = ["Pon", "Tor", "Sre", "Čet", "Pet", "Sob", "Ned"];

const MONTHS = [
  "Januar",
  "Februar",
  "Marec",
  "April",
  "Maj",
  "Junij",
  "Julij",
  "Avgust",
  "September",
  "Oktober",
  "November",
  "December",
];

type CalendarEvent = {
  id: string;
  title: string;
  city: string;
  dateLabel: string;
  time: string;
  image: string;
  eventDate: string;
};

function getDateKey(iso: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Ljubljana",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function getTodayKey() {
  return getDateKey(new Date().toISOString());
}

function toKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function CalendarScreen() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(getTodayKey());

  const [monthDate, setMonthDate] = useState(() => {
    const [year, month] = getTodayKey().split("-").map(Number);
    return new Date(year, month - 1, 1);
  });

  useEffect(() => {
    const getEvents = async () => {
      const { data, error } = await supabase
        .from("events")
        .select()
        .gte("event_date", new Date().toISOString())
        .order("event_date", { ascending: true });

      if (error) {
        console.error("Error loading calendar events:", error.message);
      } else if (data) {
        setEvents(
          (data as RawEvent[]).map((raw) => {
            const event = mapEvent(raw);
            return {
              id: event.id,
              title: event.title,
              city: event.city,
              dateLabel: event.dateLabel,
              time: event.time,
              image: event.image,
              eventDate: raw.event_date,
            };
          }),
        );
      }
      setLoading(false);
    };

    getEvents();
  }, []);

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const todayKey = getTodayKey();

  const eventDates = useMemo(
    () => new Set(events.map((event) => getDateKey(event.eventDate))),
    [events],
  );

  const selectedEvents = useMemo(
    () =>
      events.filter((event) => getDateKey(event.eventDate) === selectedDate),
    [events, selectedDate],
  );

  const calendarDays = useMemo(() => {
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(offset).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ] as (number | null)[];
  }, [year, month]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const changeMonth = (amount: number) => {
    setMonthDate(new Date(year, month + amount, 1));
  };

  const openEvent = (id: string) => {
    router.push({ pathname: "/event/[id]", params: { id } });
  };

  const renderEvent = (event: CalendarEvent) => (
    <Pressable
      key={event.id}
      onPress={() => openEvent(event.id)}
      style={styles.eventCard}
    >
      {event.image ? (
        <Image source={{ uri: event.image }} style={styles.eventImage} />
      ) : (
        <View style={[styles.eventImage, styles.eventImagePlaceholder]}>
          <CalendarDays size={25} color="#080808" />
        </View>
      )}

      <View style={styles.eventDetails}>
        <Text numberOfLines={2} style={styles.eventTitle}>
          {event.title}
        </Text>
        <View style={styles.metaRow}>
          <CalendarDays size={14} color={GREY} />
          <Text style={styles.metaText}>{event.dateLabel}</Text>
        </View>
        <View style={styles.metaRow}>
          <Clock size={14} color={GREY} />
          <Text style={styles.metaText}>{event.time}</Text>
        </View>
        <View style={styles.metaRow}>
          <MapPin size={14} color={GREY} />
          <Text style={styles.metaText}>{event.city}</Text>
        </View>
      </View>

      <ChevronRight size={19} color={GREY} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Nazaj"
          hitSlop={10}
        >
          <ArrowLeft size={26} color="#050505" strokeWidth={2.5} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.monthHeader}>
          <Text style={styles.monthTitle}>
            {MONTHS[month]} {year}
          </Text>

          <View style={styles.monthNav}>
            <Pressable
              onPress={() => changeMonth(-1)}
              style={styles.monthButton}
              accessibilityRole="button"
              accessibilityLabel="Prejšnji mesec"
              hitSlop={6}
            >
              <ChevronLeft size={24} color="#050505" strokeWidth={2.5} />
            </Pressable>
            <Pressable
              onPress={() => changeMonth(1)}
              style={styles.monthButton}
              accessibilityRole="button"
              accessibilityLabel="Naslednji mesec"
              hitSlop={6}
            >
              <ChevronRight size={24} color="#050505" strokeWidth={2.5} />
            </Pressable>
          </View>
        </View>

        <View style={styles.weekdays}>
          {WEEKDAYS.map((day) => (
            <View key={day} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{day}</Text>
            </View>
          ))}
        </View>

        <View style={styles.grid}>
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const key = toKey(year, month, day);
            const selected = selectedDate === key;
            const hasEvent = eventDates.has(key);
            const isToday = todayKey === key;

            return (
              <Pressable
                key={key}
                onPress={() => setSelectedDate(key)}
                style={styles.dayCell}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${day}. ${MONTHS[month]}`}
              >
                <View
                  style={[
                    styles.dayCircle,
                    isToday && !selected && styles.dayCircleToday,
                    selected && styles.dayCircleSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      (selected || isToday) && styles.dayTextBold,
                      selected && styles.dayTextSelected,
                    ]}
                  >
                    {day}
                  </Text>
                </View>
                {hasEvent && <View style={styles.eventDot} />}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Izbrani dan</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#050505" />
          ) : selectedEvents.length > 0 ? (
            selectedEvents.map(renderEvent)
          ) : (
            <View style={styles.emptyBox}>
              <CalendarDays size={28} color={GREY} />
              <Text style={styles.emptyText}>Na ta dan ni dogodkov.</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prihajajoči dogodki</Text>
          <Text style={styles.sectionSubtitle}>
            {events.length} prihajajočih dogodkov
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color="#050505" />
          ) : events.length > 0 ? (
            events.map(renderEvent)
          ) : (
            <Text style={styles.emptyText}>
              Trenutno ni prihajajočih dogodkov.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
