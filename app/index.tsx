
import { router } from "expo-router";

import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Ellipsis,
  Gamepad2,
  Home,
  MapPin,
  Music2,
  Search,
  Theater,
  UserRound,
  Volleyball,
} from "lucide-react-native";

import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { styles } from "../styles/home.styles";

import {
  mapEvent,
  type EventItem,
  type RawEvent,
} from "../utils/mapEvent";

import { supabase } from "../utils/supabase";

const CATEGORIES = [
  { label: "Šport", Icon: Volleyball },
  { label: "Glasba", Icon: Music2 },
  { label: "Igre", Icon: Gamepad2 },
  { label: "Gledališče", Icon: Theater },
  { label: "Knjige", Icon: BookOpen },
  { label: "Vse", Icon: Ellipsis },
];

type Tab = "home" | "search" | "calendar" | "profile";



export default function HomeScreen() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Vse");
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  const { width } = useWindowDimensions();

  useEffect(() => {
    const getEvents = async () => {
      try {
        const { data, error } = await supabase
          .from("events")
          .select()
          .order("event_date");

        if (error) throw error;

        if (data) {
          setEvents(
            (data as RawEvent[]).map(mapEvent)
          );
        }
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    getEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();

    return events.filter((event) => {
      const matchesQuery =
        !normalized ||
        `${event.title} ${event.city} ${event.dateLabel}`
          .toLocaleLowerCase()
          .includes(normalized);

      const matchesCategory =
        activeCategory === "Vse" ||
        event.category === activeCategory;

      return matchesQuery && matchesCategory;
    });
  }, [events, query, activeCategory]);

  const openEvent = (id: string) => {
    router.push({
      pathname: "/event/[id]",
      params: { id },
    });
  };

  const recommended = events.slice(0, 4);

  const horizontalCardWidth = Math.min(
    184,
    Math.max(155, width * 0.47)
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#fff"
      />

      <View style={styles.screen}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.brand}>EVENTIFY</Text>

          {/* SEARCH */}

          <View style={styles.searchWrap}>
            <Search color="#080808" size={24} strokeWidth={2.5} />

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Išči dogodke"
              placeholderTextColor="#222"
              style={styles.searchInput}
              returnKeyType="search"
              accessibilityLabel="Išči dogodke"
            />
          </View>

          {/* RECOMMENDED */}

          <SectionTitle title="Priporočeni dogodki" />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendedList}
          >
            {recommended.map((event) => (
              <Pressable
                key={event.id}
                style={[
                  styles.recommendedCard,
                  { width: horizontalCardWidth },
                ]}
                onPress={() => openEvent(event.id)}
              >
                <Image
                  source={{ uri: event.image }}
                  style={styles.recommendedImage}
                />

                <Text
                  numberOfLines={1}
                  style={styles.recommendedTitle}
                >
                  {event.title}
                </Text>

                <Text style={styles.cardMeta}>
                  {event.city}
                </Text>

                <Text style={styles.cardMeta}>
                  {event.month}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* CATEGORIES */}

          <View style={styles.categoryHeading}>
            <SectionTitle title="Kategorije" />

            <Pressable
              onPress={() => setActiveCategory("Vse")}
            >
              <Text style={styles.clearCategory}>
                Počisti
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {CATEGORIES.map(({ label, Icon }) => {
              const selected = activeCategory === label;

              return (
                <Pressable
                  key={label}
                  onPress={() => setActiveCategory(label)}
                  style={[
                    styles.categoryButton,
                    selected &&
                      styles.categoryButtonSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Kategorija ${label}`}
                >
                  <Icon
                    size={30}
                    color={selected ? "#fff" : "#050505"}
                    strokeWidth={2.2}
                  />
                </Pressable>
              );
            })}
          </ScrollView>

          {/* UPCOMING */}

          <View style={styles.upcomingHeader}>
            <SectionTitle title="Prihajajoči dogodki" />

            <Text style={styles.resultsCount}>
              {filteredEvents.length}
            </Text>
          </View>

          {loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                Nalagam dogodke…
              </Text>
            </View>
          ) : filteredEvents.length > 0 ? (
            <View style={styles.eventList}>
              {filteredEvents.map((event) => (
                <Pressable
                  key={event.id}
                  style={styles.eventRow}
                  onPress={() => openEvent(event.id)}
                >
                  <Image
                    source={{ uri: event.image }}
                    style={styles.eventImage}
                  />

                  <View style={styles.eventDetails}>
                    <Text style={styles.eventTitle}>
                      {event.title}
                    </Text>

                    <View style={styles.metaRow}>
                      <CalendarDays
                        size={16}
                        color="#171717"
                      />

                      <Text style={styles.eventMeta}>
                        {event.dateLabel} • {event.time}
                      </Text>
                    </View>

                    <View style={styles.metaRow}>
                      <MapPin
                        size={16}
                        color="#171717"
                      />

                      <Text style={styles.eventMeta}>
                        {event.city}
                      </Text>
                    </View>
                  </View>

                  <ChevronRight size={17} color="#777" />
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>
                Ni najdenih dogodkov
              </Text>

              <Text style={styles.emptyText}>
                Poskusite drugo iskanje ali izberite drugo kategorijo.
              </Text>

              <Pressable
                onPress={() => {
                  setQuery("");
                  setActiveCategory("Vse");
                }}
              >
                <Text style={styles.resetText}>
                  Ponastavi filtre
                </Text>
              </Pressable>
            </View>
          )}

          <View style={{ height: 24 }} />
        </ScrollView>

        {/* BOTTOM NAVIGATION */}

        <View style={styles.bottomBar}>
          <NavButton
            label="Domov"
            selected={activeTab === "home"}
            onPress={() => {
              setActiveTab("home");
            }}
            Icon={Home}
          />

          <NavButton
            label="Iskanje"
            selected={activeTab === "search"}
            onPress={() => {
              setActiveTab("search");
              router.push("/search");
            }}
            Icon={Search}
          />

          <NavButton
            label="Koledar"
            selected={activeTab === "calendar"}
            onPress={() => {
              setActiveTab("calendar");
              router.push("/calendar");
            }}
            Icon={CalendarDays}
          />

          <NavButton
            label="Profil"
            selected={activeTab === "profile"}
            onPress={() => {
              setActiveTab("profile");
              router.push("/profile");
            }}
            Icon={UserRound}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <Text style={styles.sectionTitle}>
      {title}
    </Text>
  );
}

function NavButton({
  label,
  selected,
  onPress,
  Icon,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  Icon: React.ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number;
  }>;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.navButton,
        selected && styles.navButtonSelected,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      <Icon
        size={31}
        color={selected ? "#fff" : "#050505"}
        strokeWidth={2.4}
      />
    </Pressable>
  );
}
