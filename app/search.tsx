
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
    X,
} from "lucide-react-native";

import React, { useEffect, useMemo, useState } from "react";

import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { styles } from "../styles/home.styles";

import {
    mapEvent,
    type EventItem,
    type RawEvent,
} from "../utils/mapEvent";

import { supabase } from "../utils/supabase";

const BLACK = "#080808";
const WHITE = "#FFFFFF";
const GREY = "#777777";

const CATEGORIES = [
  { label: "Šport", Icon: Volleyball },
  { label: "Glasba", Icon: Music2 },
  { label: "Igre", Icon: Gamepad2 },
  { label: "Gledališče", Icon: Theater },
  { label: "Knjige", Icon: BookOpen },
  { label: "Vse", Icon: Ellipsis },
];

type Tab = "home" | "search" | "calendar" | "profile";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Vse");
  const [activeTab] = useState<Tab>("search");

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  // FETCH EVENTS FROM SUPABASE

  useEffect(() => {
    const getEvents = async () => {
      try {
        const { data, error } = await supabase
          .from("events")
          .select()
          .order("event_date", { ascending: true });

        if (error) throw error;

        if (data) {
          setEvents((data as RawEvent[]).map(mapEvent));
        }
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setLoading(false);
      }
    };

    getEvents();
  }, []);

  // FILTER EVENTS

  const filteredEvents = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();

    return events.filter((event) => {
      const searchableText = [
        event.title,
        event.city,
        event.dateLabel,
        event.month,
        event.category,
      ]
        .join(" ")
        .toLocaleLowerCase();

      const matchesQuery =
        !normalized || searchableText.includes(normalized);

      const matchesCategory =
        activeCategory === "Vse" ||
        event.category.toLocaleLowerCase() ===
          activeCategory.toLocaleLowerCase();

      return matchesQuery && matchesCategory;
    });
  }, [events, query, activeCategory]);

  // OPEN EVENT DETAILS

  const openEvent = (id: string) => {
    router.push({
      pathname: "/event/[id]",
      params: { id },
    });
  };

  // NAVIGATION

  const navigate = (tab: Tab) => {
    switch (tab) {
      case "home":
        router.replace("/");
        break;

      case "search":
        break;

      case "calendar":
        router.push("/calendar");
        break;

      case "profile":
        router.push("/profile");
        break;
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: WHITE,
      }}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={WHITE}
      />

      <View style={{ flex: 1 }}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 30,
            paddingTop: 15,
            paddingBottom: 25,
          }}
        >

          {/* HEADER */}

          <Text
            style={{
              fontSize: 32,
              fontWeight: "900",
              color: BLACK,
              marginBottom: 7,
            }}
          >
            ISKANJE
          </Text>

          <Text
            style={{
              fontSize: 15,
              color: GREY,
              marginBottom: 22,
            }}
          >
            Najdi dogodke, ki te zanimajo.
          </Text>

          {/* SEARCH BAR */}

          <View
            style={{
              height: 58,
              borderWidth: 2.5,
              borderColor: BLACK,
              borderRadius: 35,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 17,
              marginBottom: 30,
              backgroundColor: WHITE,
            }}
          >
            <Search
              size={25}
              color={BLACK}
              strokeWidth={2.5}
            />

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Išči dogodke"
              placeholderTextColor="#777777"
              style={{
                flex: 1,
                marginLeft: 13,
                color: BLACK,
                fontSize: 16,
                fontWeight: "500",
                paddingVertical: 8,
              }}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Išči dogodke"
            />

            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery("")}
                hitSlop={10}
              >
                <X size={21} color={BLACK} />
              </Pressable>
            )}
          </View>

          {/* CATEGORIES */}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 17,
            }}
          >
            <Text
              style={{
                fontSize: 25,
                fontWeight: "900",
                color: BLACK,
              }}
            >
              Kategorije
            </Text>

            <Pressable
              onPress={() => setActiveCategory("Vse")}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: GREY,
                  textDecorationLine: "underline",
                }}
              >
                Počisti
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              gap: 13,
              paddingBottom: 30,
            }}
          >
            {CATEGORIES.map(({ label, Icon }) => {
              const selected = activeCategory === label;

              return (
                <Pressable
                  key={label}
                  onPress={() => setActiveCategory(label)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Kategorija ${label}`}
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: 40,
                    borderWidth: 2.5,
                    borderColor: BLACK,
                    backgroundColor: selected ? BLACK : WHITE,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon
                    size={33}
                    color={selected ? WHITE : BLACK}
                    strokeWidth={2.4}
                  />
                </Pressable>
              );
            })}
          </ScrollView>

          {/* RESULTS HEADER */}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 20,
            }}
          >
            <Text
              style={{
                fontSize: 25,
                fontWeight: "900",
                color: BLACK,
              }}
            >
              {query.trim()
                ? "Rezultati iskanja"
                : "Vsi dogodki"}
            </Text>

            <Text
              style={{
                fontSize: 14,
                color: GREY,
              }}
            >
              {filteredEvents.length}
            </Text>
          </View>

          {/* LOADING */}

          {loading ? (
            <View
              style={{
                paddingVertical: 40,
                alignItems: "center",
              }}
            >
              <ActivityIndicator
                size="large"
                color={BLACK}
              />

              <Text
                style={{
                  marginTop: 12,
                  color: GREY,
                  fontSize: 14,
                }}
              >
                Nalagam dogodke...
              </Text>
            </View>
          ) : filteredEvents.length > 0 ? (

            /* EVENT RESULTS */

            <View style={{ gap: 22 }}>
              {filteredEvents.map((event) => (
                <Pressable
                  key={event.id}
                  onPress={() => openEvent(event.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  {/* EVENT IMAGE */}

                  {event.image ? (
                    <Image
                      source={{ uri: event.image }}
                      style={{
                        width: 112,
                        height: 112,
                        borderRadius: 17,
                        backgroundColor: "#EAEAEA",
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 112,
                        height: 112,
                        borderRadius: 17,
                        backgroundColor: "#EAEAEA",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <CalendarDays
                        size={30}
                        color={BLACK}
                      />
                    </View>
                  )}

                  {/* EVENT INFORMATION */}

                  <View
                    style={{
                      flex: 1,
                      gap: 7,
                    }}
                  >
                    <Text
                      numberOfLines={2}
                      style={{
                        fontSize: 16,
                        fontWeight: "800",
                        color: BLACK,
                        lineHeight: 21,
                      }}
                    >
                      {event.title}
                    </Text>

                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <CalendarDays
                        size={16}
                        color={BLACK}
                      />

                      <Text
                        style={{
                          fontSize: 13,
                          color: "#333333",
                        }}
                      >
                        {event.dateLabel} • {event.time}
                      </Text>
                    </View>

                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <MapPin
                        size={16}
                        color={BLACK}
                      />

                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 13,
                          color: "#333333",
                        }}
                      >
                        {event.city}
                      </Text>
                    </View>

                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: GREY,
                      }}
                    >
                      {event.category}
                    </Text>
                  </View>

                  <ChevronRight
                    size={19}
                    color={GREY}
                  />
                </Pressable>
              ))}
            </View>

          ) : (

            /* EMPTY STATE */

            <View
              style={{
                borderWidth: 2,
                borderColor: BLACK,
                borderRadius: 20,
                padding: 28,
                alignItems: "center",
                marginTop: 10,
              }}
            >
              <Search
                size={38}
                color={BLACK}
              />

              <Text
                style={{
                  fontSize: 19,
                  fontWeight: "900",
                  color: BLACK,
                  marginTop: 15,
                }}
              >
                Ni najdenih dogodkov
              </Text>

              <Text
                style={{
                  fontSize: 13,
                  color: GREY,
                  textAlign: "center",
                  marginTop: 8,
                  lineHeight: 20,
                }}
              >
                Poskusi drugo iskanje ali izberi drugo kategorijo.
              </Text>

              <Pressable
                onPress={() => {
                  setQuery("");
                  setActiveCategory("Vse");
                }}
                style={{
                  backgroundColor: BLACK,
                  borderWidth: 2,
                  borderColor: BLACK,
                  paddingHorizontal: 22,
                  paddingVertical: 12,
                  borderRadius: 30,
                  marginTop: 20,
                }}
              >
                <Text
                  style={{
                    color: WHITE,
                    fontWeight: "800",
                    fontSize: 14,
                  }}
                >
                  Ponastavi iskanje
                </Text>
              </Pressable>
            </View>
          )}

          <View style={{ height: 25 }} />

        </ScrollView>

        {/* BOTTOM NAVIGATION - SAME AS HOME */}

        <View
          style={styles.bottomBar}
        >
          <NavButton
            label="Domov"
            selected={activeTab === "home"}
            onPress={() => navigate("home")}
            Icon={Home}
          />

          <NavButton
            label="Iskanje"
            selected={activeTab === "search"}
            onPress={() => navigate("search")}
            Icon={Search}
          />

          <NavButton
            label="Koledar"
            selected={activeTab === "calendar"}
            onPress={() => navigate("calendar")}
            Icon={CalendarDays}
          />

          <NavButton
            label="Profil"
            selected={activeTab === "profile"}
            onPress={() => navigate("profile")}
            Icon={UserRound}
          />
        </View>

      </View>
    </SafeAreaView>
  );
}

// NAVIGATION BUTTON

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
        color={selected ? WHITE : BLACK}
        strokeWidth={2.4}
      />
    </Pressable>
  );
}
