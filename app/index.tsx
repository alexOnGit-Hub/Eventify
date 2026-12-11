import React, { useMemo, useState } from "react";
import {
    Image,
    Pressable,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
    useWindowDimensions,
} from "react-native";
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

type EventItem = {
    id: string;
    title: string;
    city: string;
    dateLabel: string;
    month: string;
    time: string;
    category: string;
    image: string;
};

const EVENTS: EventItem[] = [
    {
        id: "ceramics",
        title: "Tečaj keramike",
        city: "Ljubljana",
        dateLabel: "Ned., 22. 1. 27",
        month: "Januar 2027",
        time: "11:00",
        category: "Razstave",
        image:
            "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=900&auto=format&fit=crop&q=85",
    },
    {
        id: "ski",
        title: "Nočno smučanje",
        city: "Pohorje",
        dateLabel: "Ned., 2. 2. 27",
        month: "Februar 2027",
        time: "18:00",
        category: "Šport",
        image:
            "https://images.unsplash.com/photo-1551524164-6cf2ac531e4b?w=900&auto=format&fit=crop&q=85",
    },
    {
        id: "fehtarji",
        title: "Fehtarji Festival",
        city: "Celje",
        dateLabel: "Ned., 13. 2. 27",
        month: "Februar 2027",
        time: "21:00",
        category: "Glasba",
        image:
            "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900&auto=format&fit=crop&q=85",
    },
    {
        id: "cooking",
        title: "Tečaj kuhanja",
        city: "Trbovlje",
        dateLabel: "Ned., 19. 3. 27",
        month: "Marec 2027",
        time: "15:00",
        category: "Razstave",
        image:
            "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=900&auto=format&fit=crop&q=85",
    },
    {
        id: "jakov",
        title: "Jakov Jozinović",
        city: "Trieste",
        dateLabel: "Sob., 10. 4. 27",
        month: "April 2027",
        time: "20:30",
        category: "Glasba",
        image:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900&auto=format&fit=crop&q=85",
    },
    {
        id: "mi2",
        title: "Mi2 Natur",
        city: "Maribor",
        dateLabel: "Pet., 22. 5. 27",
        month: "Maj 2027",
        time: "20:00",
        category: "Glasba",
        image:
            "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=900&auto=format&fit=crop&q=85",
    },
];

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
    const { width } = useWindowDimensions();

    const filteredEvents = useMemo(() => {
        const normalized = query.trim().toLocaleLowerCase();
        return EVENTS.filter((event) => {
            const matchesQuery =
                !normalized ||
                `${event.title} ${event.city} ${event.dateLabel}`
                    .toLocaleLowerCase()
                    .includes(normalized);
            const matchesCategory =
                activeCategory === "Vse" || event.category === activeCategory;
            return matchesQuery && matchesCategory;
        });
    }, [query, activeCategory]);

    const recommended = EVENTS.slice(1, 5);
    const horizontalCardWidth = Math.min(184, Math.max(155, width * 0.47));

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <View style={styles.screen}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <Text style={styles.brand}>EVENTIFY</Text>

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

                    <SectionTitle title="Priporočeni dogodki" />
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.recommendedList}
                    >
                        {recommended.map((event) => (
                            <Pressable
                                key={event.id}
                                style={[styles.recommendedCard, { width: horizontalCardWidth }]}
                                onPress={() => {
                                    setQuery(event.title);
                                    setActiveCategory("Vse");
                                }}
                            >
                                <Image source={{ uri: event.image }} style={styles.recommendedImage} />
                                <Text numberOfLines={1} style={styles.recommendedTitle}>
                                    {event.title}
                                </Text>
                                <Text style={styles.cardMeta}>{event.city}</Text>
                                <Text style={styles.cardMeta}>{event.month}</Text>
                            </Pressable>
                        ))}
                    </ScrollView>

                    <View style={styles.categoryHeading}>
                        <SectionTitle title="Kategorije" />
                        <Pressable onPress={() => setActiveCategory("Vse")}>
                            <Text style={styles.clearCategory}>Počisti</Text>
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
                                        selected && styles.categoryButtonSelected,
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

                    <View style={styles.upcomingHeader}>
                        <SectionTitle title="Prihajajoči dogodki" />
                        <Text style={styles.resultsCount}>{filteredEvents.length}</Text>
                    </View>

                    {filteredEvents.length > 0 ? (
                        <View style={styles.eventList}>
                            {filteredEvents.map((event) => (
                                <Pressable
                                    key={event.id}
                                    style={styles.eventRow}
                                    onPress={() => setQuery(event.title)}
                                >
                                    <Image source={{ uri: event.image }} style={styles.eventImage} />
                                    <View style={styles.eventDetails}>
                                        <Text style={styles.eventTitle}>{event.title}</Text>
                                        <View style={styles.metaRow}>
                                            <CalendarDays size={16} color="#171717" />
                                            <Text style={styles.eventMeta}>
                                                {event.dateLabel} • {event.time}
                                            </Text>
                                        </View>
                                        <View style={styles.metaRow}>
                                            <MapPin size={16} color="#171717" />
                                            <Text style={styles.eventMeta}>{event.city}</Text>
                                        </View>
                                    </View>
                                    <ChevronRight size={17} color="#777" />
                                </Pressable>
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyTitle}>Ni najdenih dogodkov</Text>
                            <Text style={styles.emptyText}>
                                Poskusite drugo iskanje ali izberite drugo kategorijo.
                            </Text>
                            <Pressable
                                onPress={() => {
                                    setQuery("");
                                    setActiveCategory("Vse");
                                }}
                            >
                                <Text style={styles.resetText}>Ponastavi filtre</Text>
                            </Pressable>
                        </View>
                    )}
                    <View style={{ height: 24 }} />
                </ScrollView>

                <View style={styles.bottomBar}>
                    <NavButton
                        label="Domov"
                        selected={activeTab === "home"}
                        onPress={() => setActiveTab("home")}
                        Icon={Home}
                    />
                    <NavButton
                        label="Iskanje"
                        selected={activeTab === "search"}
                        onPress={() => setActiveTab("search")}
                        Icon={Search}
                    />
                    <NavButton
                        label="Koledar"
                        selected={activeTab === "calendar"}
                        onPress={() => setActiveTab("calendar")}
                        Icon={CalendarDays}
                    />
                    <NavButton
                        label="Profil"
                        selected={activeTab === "profile"}
                        onPress={() => setActiveTab("profile")}
                        Icon={UserRound}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

function SectionTitle({ title }: { title: string }) {
    return <Text style={styles.sectionTitle}>{title}</Text>;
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
    Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}) {
    return (
        <Pressable
            onPress={onPress}
            style={[styles.navButton, selected && styles.navButtonSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
        >
            <Icon size={31} color={selected ? "#fff" : "#050505"} strokeWidth={2.4} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#fff" },
    screen: { flex: 1, backgroundColor: "#fff" },
    scrollContent: { paddingTop: 12, paddingBottom: 104 },
    brand: {
        alignSelf: "center",
        marginBottom: 16,
        color: "#111",
        fontSize: 43,
        fontWeight: "900",
        letterSpacing: 1.2,
    },
    searchWrap: {
        height: 54,
        marginHorizontal: 22,
        borderWidth: 2,
        borderColor: "#050505",
        borderRadius: 30,
        paddingHorizontal: 15,
        flexDirection: "row",
        alignItems: "center",
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        color: "#111",
        fontSize: 19,
        textAlign: "center",
        paddingVertical: 0,
    },
    sectionTitle: {
        color: "#080808",
        fontSize: 22,
        fontWeight: "800",
        letterSpacing: -0.35,
    },
    recommendedList: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 8 },
    recommendedCard: { marginRight: 14 },
    recommendedImage: {
        width: "100%",
        height: 145,
        borderRadius: 25,
        backgroundColor: "#eee",
    },
    recommendedTitle: {
        marginTop: 8,
        color: "#080808",
        fontSize: 15,
        fontWeight: "800",
    },
    cardMeta: { color: "#171717", fontSize: 14, marginTop: 1 },
    categoryHeading: {
        marginTop: 12,
        paddingHorizontal: 22,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    clearCategory: { color: "#555", fontSize: 12, textDecorationLine: "underline" },
    categoryList: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 8, gap: 10 },
    categoryButton: {
        width: 58,
        height: 58,
        borderRadius: 32,
        borderWidth: 2,
        borderColor: "#050505",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff",
    },
    categoryButtonSelected: { backgroundColor: "#050505" },
    upcomingHeader: {
        marginTop: 18,
        paddingHorizontal: 22,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    resultsCount: { color: "#777", fontSize: 13 },
    eventList: { paddingHorizontal: 22, paddingTop: 14, gap: 15 },
    eventRow: { minHeight: 82, flexDirection: "row", alignItems: "center" },
    eventImage: {
        width: 120,
        height: 76,
        borderRadius: 15,
        backgroundColor: "#eee",
    },
    eventDetails: { flex: 1, marginLeft: 15, gap: 5 },
    eventTitle: { color: "#111", fontSize: 16, fontWeight: "600" },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    eventMeta: { color: "#3d3d3d", fontSize: 13 },
    emptyState: { paddingHorizontal: 22, paddingVertical: 35, alignItems: "center" },
    emptyTitle: { fontSize: 17, fontWeight: "700", color: "#111" },
    emptyText: { marginTop: 7, color: "#666", textAlign: "center" },
    resetText: { marginTop: 14, color: "#111", fontWeight: "700", textDecorationLine: "underline" },
    bottomBar: {
        position: "absolute",
        bottom: 12,
        left: 20,
        right: 20,
        height: 70,
        borderRadius: 40,
        borderWidth: 2.5,
        borderColor: "#050505",
        backgroundColor: "#fff",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: 7,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 5,
    },
    navButton: {
        width: 66,
        height: 54,
        borderRadius: 30,
        alignItems: "center",
        justifyContent: "center",
    },
    navButtonSelected: { backgroundColor: "#050505" },
});
