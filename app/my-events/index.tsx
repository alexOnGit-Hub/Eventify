import { Redirect, router, useFocusEffect } from "expo-router";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react-native";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../../styles/myEvents.styles";
import { mapEvent, type EventItem, type RawEvent } from "../../utils/mapEvent";
import { supabase } from "../../utils/supabase";
import { useProfile } from "../../utils/useProfile";

export default function MyEventsScreen() {
  const { session, loading: profileLoading, isOrganization } = useProfile();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const userId = session?.user.id;

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;

      const getMyEvents = async () => {
        const { data, error } = await supabase
          .from("events")
          .select()
          .eq("createdBy", userId)
          .order("event_date");

        if (error) {
          console.error("Error fetching my events:", error.message);
        } else if (data) {
          setEvents((data as RawEvent[]).map(mapEvent));
        }
        setLoading(false);
      };

      getMyEvents();
    }, [userId]),
  );

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const deleteEvent = async (id: string) => {
    const { error } = await supabase.from("events").delete().eq("event_id", id);
    if (error) {
      console.error("Error deleting event:", error.message);
      return;
    }
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const confirmDelete = (event: EventItem) => {
    const text = `Ali res želiš izbrisati dogodek "${event.title}"?`;

    if (Platform.OS === "web") {
      if (window.confirm(text)) deleteEvent(event.id);
      return;
    }

    Alert.alert("Izbriši dogodek", text, [
      { text: "Prekliči", style: "cancel" },
      { text: "Izbriši", style: "destructive", onPress: () => deleteEvent(event.id) },
    ]);
  };

  if (!profileLoading && !isOrganization) {
    return <Redirect href="/profile" />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Nazaj"
          hitSlop={10}
        >
          <ArrowLeft size={26} color="#050505" strokeWidth={2.5} />
        </Pressable>
        <Text style={styles.headerTitle}>Moji dogodki</Text>
        <Pressable
          onPress={() => router.push("/my-events/edit")}
          style={[styles.iconButton, styles.iconButtonDark]}
          accessibilityRole="button"
          accessibilityLabel="Dodaj dogodek"
          hitSlop={10}
        >
          <Plus size={26} color="#fff" strokeWidth={2.5} />
        </Pressable>
      </View>

      {profileLoading || loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#050505" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {events.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Še nimaš dogodkov</Text>
              <Pressable
                style={styles.primaryButton}
                onPress={() => router.push("/my-events/edit")}
              >
                <Text style={styles.primaryButtonText}>Dodaj prvi dogodek</Text>
              </Pressable>
            </View>
          ) : (
            events.map((event) => (
              <View key={event.id} style={styles.card}>
                <Pressable
                  style={styles.cardMain}
                  onPress={() =>
                    router.push({ pathname: "/event/[id]", params: { id: event.id } })
                  }
                >
                  {event.image ? (
                    <Image source={{ uri: event.image }} style={styles.cardImage} />
                  ) : (
                    <View style={styles.cardImage} />
                  )}
                  <View style={styles.cardDetails}>
                    <Text numberOfLines={2} style={styles.cardTitle}>
                      {event.title}
                    </Text>
                    <View style={styles.metaRow}>
                      <CalendarDays size={14} color="#777" />
                      <Text style={styles.metaText}>
                        {event.dateLabel} • {event.time}
                      </Text>
                    </View>
                    <View style={styles.metaRow}>
                      <MapPin size={14} color="#777" />
                      <Text style={styles.metaText}>{event.city}</Text>
                    </View>
                  </View>
                </Pressable>

                <View style={styles.cardActions}>
                  <Pressable
                    style={styles.actionButton}
                    onPress={() =>
                      router.push({ pathname: "/my-events/edit", params: { id: event.id } })
                    }
                  >
                    <Pencil size={18} color="#050505" />
                    <Text style={styles.actionText}>Uredi</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.actionButton, styles.actionButtonDanger]}
                    onPress={() => confirmDelete(event)}
                  >
                    <Trash2 size={18} color="#c0262d" />
                    <Text style={[styles.actionText, styles.actionTextDanger]}>
                      Izbriši
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
