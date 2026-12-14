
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

import { mapEvent, type RawEvent } from "../utils/mapEvent";
import { supabase } from "../utils/supabase";

const WEEKDAYS = [
  "Pon", "Tor", "Sre", "Čet", "Pet", "Sob", "Ned",
];

const MONTHS = [
  "Januar", "Februar", "Marec", "April",
  "Maj", "Junij", "Julij", "Avgust",
  "September", "Oktober", "November", "December",
];

const BLACK = "#080808";
const GREY = "#777777";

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

export default function CalendarScreen() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(getTodayKey());

  const [monthDate, setMonthDate] = useState(() => {
    const now = new Date();

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Ljubljana",
      year: "numeric",
      month: "numeric",
    }).formatToParts(now);

    const year = Number(
      parts.find((p) => p.type === "year")?.value
    );

    const month =
      Number(parts.find((p) => p.type === "month")?.value) - 1;

    return new Date(year, month, 1);
  });

  useEffect(() => {
    const getEvents = async () => {
      try {
        const { data, error } = await supabase
          .from("events")
          .select()
          .order("event_date", { ascending: true });

        if (error) throw error;

        const mapped = (data as RawEvent[]).map((raw) => {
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
        });

        setEvents(mapped);
      } catch (error) {
        console.error("Error loading calendar events:", error);
      } finally {
        setLoading(false);
      }
    };

    getEvents();
  }, []);

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const todayKey = getTodayKey();

  const upcomingEvents = useMemo(() => {
    return events
      .filter((event) => {
        const date = new Date(event.eventDate);

        return (
          !Number.isNaN(date.getTime()) &&
          date.getTime() >= Date.now()
        );
      })
      .sort(
        (a, b) =>
          new Date(a.eventDate).getTime() -
          new Date(b.eventDate).getTime()
      );
  }, [events]);

  const eventDates = useMemo(() => {
    return new Set(
      upcomingEvents.map((event) =>
        getDateKey(event.eventDate)
      )
    );
  }, [upcomingEvents]);

  const selectedEvents = useMemo(() => {
    return upcomingEvents.filter(
      (event) => getDateKey(event.eventDate) === selectedDate
    );
  }, [upcomingEvents, selectedDate]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);

    const offset = (firstDay.getDay() + 6) % 7;

    const daysInMonth = new Date(
      year,
      month + 1,
      0
    ).getDate();

    return [
      ...Array(offset).fill(null),
      ...Array.from(
        { length: daysInMonth },
        (_, i) => i + 1
      ),
    ];
  }, [year, month]);

  const changeMonth = (amount: number) => {
    setMonthDate(new Date(year, month + amount, 1));
  };

  const selectDay = (day: number) => {
    const key =
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    setSelectedDate(key);
  };

  const openEvent = (id: string) => {
    router.push({
      pathname: "/event/[id]",
      params: { id },
    });
  };

  const renderEvent = (event: CalendarEvent) => (
    <Pressable
      key={event.id}
      onPress={() => openEvent(event.id)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#EEEEEE",
      }}
    >
      {event.image ? (
        <Image
          source={{ uri: event.image }}
          style={{
            width: 76,
            height: 76,
            borderRadius: 11,
            backgroundColor: "#EEEEEE",
          }}
        />
      ) : (
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: 11,
            backgroundColor: "#EEEEEE",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CalendarDays size={25} color={BLACK} />
        </View>
      )}

      <View style={{ flex: 1, marginLeft: 13 }}>
        <Text
          numberOfLines={2}
          style={{
            color: BLACK,
            fontSize: 15,
            fontWeight: "700",
            marginBottom: 7,
          }}
        >
          {event.title}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 5,
          }}
        >
          <CalendarDays size={14} color={GREY} />
          <Text
            style={{
              color: GREY,
              fontSize: 12,
              marginLeft: 6,
            }}
          >
            {event.dateLabel}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 5,
          }}
        >
          <Clock size={14} color={GREY} />
          <Text
            style={{
              color: GREY,
              fontSize: 12,
              marginLeft: 6,
            }}
          >
            {event.time}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <MapPin size={14} color={GREY} />
          <Text
            style={{
              color: GREY,
              fontSize: 12,
              marginLeft: 6,
            }}
          >
            {event.city}
          </Text>
        </View>
      </View>

      <ChevronRight size={19} color={GREY} />
    </Pressable>
  );

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingVertical: 14,
        }}
      >
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <ArrowLeft size={25} color={BLACK} />
        </Pressable>

        <Text
          style={{
            fontSize: 22,
            fontWeight: "900",
            color: BLACK,
            marginLeft: 18,
          }}
        >
          KOLEDAR
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 35,
        }}
      >
        {/* MONTH HEADER */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 15,
            marginBottom: 22,
          }}
        >
          <Text
            style={{
              fontSize: 22,
              fontWeight: "800",
              color: BLACK,
            }}
          >
            {MONTHS[month]} {year}
          </Text>

          <View style={{ flexDirection: "row", gap: 18 }}>
            <Pressable onPress={() => changeMonth(-1)}>
              <ChevronLeft size={25} color={BLACK} />
            </Pressable>

            <Pressable onPress={() => changeMonth(1)}>
              <ChevronRight size={25} color={BLACK} />
            </Pressable>
          </View>
        </View>

        {/* WEEKDAYS */}

        <View
          style={{
            flexDirection: "row",
            marginBottom: 12,
          }}
        >
          {WEEKDAYS.map((day) => (
            <View
              key={day}
              style={{
                flex: 1,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: GREY,
                }}
              >
                {day}
              </Text>
            </View>
          ))}
        </View>

        {/* CALENDAR GRID */}

        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {calendarDays.map((day, index) => {
            if (day === null) {
              return (
                <View
                  key={`empty-${index}`}
                  style={{
                    width: "14.2857%",
                    height: 54,
                  }}
                />
              );
            }

            const key =
              `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            const selected = selectedDate === key;
            const hasEvent = eventDates.has(key);
            const isToday = todayKey === key;

            return (
              <Pressable
                key={key}
                onPress={() => selectDay(day)}
                style={{
                  width: "14.2857%",
                  height: 54,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: selected
                      ? BLACK
                      : "transparent",
                    borderWidth:
                      isToday && !selected ? 1 : 0,
                    borderColor: BLACK,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight:
                        selected || isToday ? "800" : "500",
                      color: selected ? "#FFFFFF" : BLACK,
                    }}
                  >
                    {day}
                  </Text>
                </View>

                {hasEvent && (
                  <View
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 3,
                      backgroundColor: selected
                        ? "#FFFFFF"
                        : BLACK,
                      position: "absolute",
                      bottom: 1,
                    }}
                  />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* SELECTED DAY */}

        <View style={{ marginTop: 30 }}>
          <Text
            style={{
              fontSize: 19,
              fontWeight: "800",
              color: BLACK,
              marginBottom: 15,
            }}
          >
            Izbrani dan
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color={BLACK} />
          ) : selectedEvents.length > 0 ? (
            selectedEvents.map(renderEvent)
          ) : (
            <View
              style={{
                backgroundColor: "#F6F6F6",
                borderRadius: 14,
                padding: 20,
                alignItems: "center",
              }}
            >
              <CalendarDays size={28} color={GREY} />

              <Text
                style={{
                  color: GREY,
                  fontSize: 13,
                  marginTop: 9,
                }}
              >
                Na ta dan ni dogodkov.
              </Text>
            </View>
          )}
        </View>

        {/* UPCOMING EVENTS */}

        <View style={{ marginTop: 32 }}>
          <Text
            style={{
              fontSize: 21,
              fontWeight: "900",
              color: BLACK,
              marginBottom: 5,
            }}
          >
            Prihajajoči dogodki
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: GREY,
              marginBottom: 17,
            }}
          >
            {upcomingEvents.length} prihajajočih dogodkov
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color={BLACK} />
          ) : upcomingEvents.length > 0 ? (
            upcomingEvents.map(renderEvent)
          ) : (
            <Text style={{ color: GREY, fontSize: 14 }}>
              Trenutno ni prihajajočih dogodkov.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
