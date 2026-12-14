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
  Image,
  Linking,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../../styles/eventDetail.styles";
import { mapEvent, type RawEvent } from "../../utils/mapEvent";
import { supabase } from "../../utils/supabase";

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [raw, setRaw] = useState<RawEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getEvent = async () => {
      const { data, error } = await supabase
        .from("events")
        .select()
        .eq("event_id", id)
        .single();

      if (error) {
        console.error("Error fetching event:", error.message);
      } else {
        setRaw(data as RawEvent);
      }
      setLoading(false);
    };

    getEvent();
  }, [id]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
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
          <Text style={styles.emptyTitle}>Dogodek ni najden</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {event.image ? (
            <Image source={{ uri: event.image }} style={styles.image} />
          ) : (
            <View style={styles.image} />
          )}

          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.infoList}>
            <InfoRow Icon={CalendarDays} text={event.dateLabel} />
            <InfoRow Icon={Clock} text={event.time} />
            <InfoRow
              Icon={MapPin}
              text={[raw.event_venue, event.city].filter(Boolean).join(", ")}
            />
            <InfoRow Icon={Tag} text={event.category} />
            {raw.lowest_price != null && (
              <InfoRow
                Icon={Ticket}
                text={`Od ${Number(raw.lowest_price).toFixed(2).replace(".", ",")} €`}
              />
            )}
          </View>

          {raw.event_link ? (
            <Pressable
              style={styles.linkButton}
              onPress={() => Linking.openURL(raw.event_link)}
              accessibilityRole="link"
            >
              <Text style={styles.linkButtonText}>Več o dogodku</Text>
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
  Icon: React.ComponentType<{ size?: number; color?: string }>;
  text: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Icon size={20} color="#171717" />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}
