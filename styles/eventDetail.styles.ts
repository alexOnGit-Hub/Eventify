import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: "#111" },
  content: { paddingHorizontal: 22, paddingBottom: 40 },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 25,
    backgroundColor: "#eee",
    marginTop: 8,
  },
  title: {
    marginTop: 18,
    color: "#080808",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  infoList: { marginTop: 18, gap: 14 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  infoText: { flex: 1, color: "#222", fontSize: 16 },
  linkButton: {
    marginTop: 28,
    height: 54,
    borderRadius: 30,
    backgroundColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
  },
  linkButtonText: { color: "#fff", fontSize: 17, fontWeight: "800" },
});
