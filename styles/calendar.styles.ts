import { StyleSheet } from "react-native";

export const BLACK = "#080808";
export const GREY = "#777777";

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 8 },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingHorizontal: 22, paddingBottom: 40 },

  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 22,
  },
  monthTitle: {
    color: BLACK,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  monthNav: { flexDirection: "row", gap: 10 },
  monthButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
  },

  weekdays: { flexDirection: "row", marginBottom: 12 },
  weekdayCell: { flex: 1, alignItems: "center" },
  weekdayText: { color: GREY, fontSize: 12, fontWeight: "700" },

  grid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: {
    width: "14.2857%",
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleToday: { borderWidth: 2, borderColor: "#050505" },
  dayCircleSelected: { backgroundColor: "#050505", borderRadius: 19 },
  dayText: { color: BLACK, fontSize: 14, fontWeight: "500" },
  dayTextBold: { fontWeight: "800" },
  dayTextSelected: { color: "#fff" },
  eventDot: {
    position: "absolute",
    bottom: 2,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#050505",
  },

  section: { marginTop: 30 },
  sectionTitle: {
    color: BLACK,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.35,
    marginBottom: 14,
  },
  sectionSubtitle: {
    marginTop: -8,
    marginBottom: 16,
    color: GREY,
    fontSize: 13,
  },

  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginBottom: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#050505",
    backgroundColor: "#fff",
  },
  eventImage: {
    width: 76,
    height: 76,
    borderRadius: 15,
    backgroundColor: "#eee",
  },
  eventImagePlaceholder: { alignItems: "center", justifyContent: "center" },
  eventDetails: { flex: 1, marginLeft: 13, gap: 5 },
  eventTitle: {
    color: BLACK,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { color: GREY, fontSize: 12 },

  emptyBox: {
    alignItems: "center",
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#eee",
  },
  emptyText: { marginTop: 9, color: GREY, fontSize: 14 },
});
