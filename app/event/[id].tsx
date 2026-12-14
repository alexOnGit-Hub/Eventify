
import { router, useLocalSearchParams } from "expo-router";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Tag,
  Ticket,
} from "lucide-react-native";

import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";

import * as Calendar from "expo-calendar";

import { SafeAreaView } from "react-native-safe-area-context";

import { styles } from "../../styles/eventDetail.styles";
import { mapEvent, type RawEvent } from "../../utils/mapEvent";
import { supabase } from "../../utils/supabase";

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [raw, setRaw] = useState<RawEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCalendar, setAddingToCalendar] = useState(false);

  useEffect(() => {
    const getEvent = async () => {
      try {
        const { data, error } = await supabase
          .from("events")
          .select()
          .eq("event_id", id)
          .single();

        if (error) throw error;

        setRaw(data as RawEvent);
      } catch (error) {
        console.error("Error fetching event:", error);
      } finally {
        setLoading(false);
      }
    };

    getEvent();
  }, [id]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const addToCalendar = async () => {
    if (!raw) return;

    try {
      setAddingToCalendar(true);

      const { status } =
        await Calendar.requestCalendarPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Dovoljenje potrebno",
          "Dovolite dostop do koledarja za dodajanje dogodkov."
        );
        return;
      }

      const calendars = await Calendar.getCalendarsAsync(
        Calendar.EntityTypes.EVENT
      );

      const writableCalendars = calendars.filter(
        (calendar) => calendar.allowsModifications
      );

      if (writableCalendars.length === 0) {
        Alert.alert(
          "Koledar ni na voljo",
          "Na napravi ni koledarja, v katerega bi lahko dodali dogodek."
        );
        return;
      }

      const selectedCalendar =
        writableCalendars.find((calendar) => calendar.isPrimary) ??
        writableCalendars[0];

      const startDate = new Date(raw.event_date);

      if (Number.isNaN(startDate.getTime())) {
        Alert.alert("Napaka", "Datum dogodka ni veljaven.");
        return;
      }

      const endDate = new Date(
        startDate.getTime() + 60 * 60 * 1000
      );

      await Calendar.createEventAsync(selectedCalendar.id, {
        title: raw.event_name,
        startDate,
        endDate,
        location: [raw.event_venue, raw.city]
          .filter(Boolean)
          .join(", "),
        timeZone: "Europe/Ljubljana",
        notes: raw.event_link
          ? `Več informacij: ${raw.event_link}`
          : undefined,
      });

      Alert.alert(
        "Uspešno dodano!",
        "Dogodek je bil dodan v vaš koledar."
      );
    } catch (error) {
      console.error("Calendar error:", error);

      Alert.alert(
        "Napaka",
        "Dogodka ni bilo mogoče dodati v koledar."
      );
    } finally {
      setAddingToCalendar(false);
    }
  };

  const event = raw ? mapEvent(raw) : null;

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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#050505" />
        </View>
      ) : !raw || !event ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>
            Dogodek ni najden
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {event.image ? (
            <Image
              source={{ uri: event.image }}
              style={styles.image}
            />
          ) : (
            <View style={styles.image} />
          )}

          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.infoList}>
            <InfoRow
              Icon={CalendarDays}
              text={event.dateLabel}
            />

            <InfoRow
              Icon={Clock}
              text={event.time}
            />

            <InfoRow
              Icon={MapPin}
              text={[raw.event_venue, event.city]
                .filter(Boolean)
                .join(", ")}
            />

            <InfoRow
              Icon={Tag}
              text={event.category}
            />

            {raw.lowest_price != null && (
              <InfoRow
                Icon={Ticket}
                text={`Od ${Number(raw.lowest_price)
                  .toFixed(2)
                  .replace(".", ",")} €`}
              />
            )}
          </View>

          {/* ADD TO CALENDAR */}

          <Pressable
            style={{
              backgroundColor: "#080808",
              paddingVertical: 17,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 10,
              marginTop: 24,
              marginBottom: 16,
              opacity: addingToCalendar ? 0.6 : 1,
            }}
            onPress={addToCalendar}
            disabled={addingToCalendar}
            accessibilityRole="button"
          >
            {addingToCalendar ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <CalendarDays size={21} color="#FFFFFF" />
            )}

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 16,
                fontWeight: "700",
              }}
            >
              {addingToCalendar
                ? "Dodajanje..."
                : "Dodaj v koledar"}
            </Text>
          </Pressable>

          {raw.event_link ? (
            <Pressable
              style={styles.linkButton}
              onPress={() => Linking.openURL(raw.event_link)}
              accessibilityRole="link"
            >
              <Text style={styles.linkButtonText}>
                Več o dogodku
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function InfoRow({
  Icon,
  text,
}: {
  Icon: React.ComponentType<{
    size?: number;
    color?: string;
  }>;
  text: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Icon size={20} color="#171717" />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}
