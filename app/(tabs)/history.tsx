import { useState, useMemo } from "react";
import { Text, View, Pressable, StyleSheet, TextInput, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCaseStore } from "@/lib/case-store";
import { SEVERITY_CONFIG } from "@/lib/types";
import type { CaseRecord } from "@/lib/types";

type FilterType = "all" | "today" | "week" | "critical" | "pending";

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "critical", label: "Critical" },
  { key: "pending", label: "Follow-up" },
];

export default function HistoryScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state } = useCaseStore();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const filteredCases = useMemo(() => {
    let cases = state.cases;

    // Apply search
    if (search.trim()) {
      const q = search.toLowerCase();
      cases = cases.filter(
        (c) =>
          c.diagnosis.conditionName.toLowerCase().includes(q) ||
          c.patientInfo.notes.toLowerCase().includes(q)
      );
    }

    // Apply filter
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

    switch (activeFilter) {
      case "today":
        cases = cases.filter((c) => c.createdAt.startsWith(today));
        break;
      case "week":
        cases = cases.filter((c) => c.createdAt >= weekAgo);
        break;
      case "critical":
        cases = cases.filter((c) => c.diagnosis.severity === "critical");
        break;
      case "pending":
        cases = cases.filter((c) => c.followUpStatus === "pending");
        break;
    }

    return cases;
  }, [state.cases, search, activeFilter]);

  function renderCaseItem({ item }: { item: CaseRecord }) {
    const severity = SEVERITY_CONFIG[item.diagnosis.severity];
    const date = new Date(item.createdAt);
    const dateStr = date.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

    return (
      <Pressable
        onPress={() => router.push({ pathname: "/case-detail" as any, params: { id: item.id } })}
        style={({ pressed }) => [styles.caseCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
      >
        <View style={[styles.severityStripe, { backgroundColor: severity.color }]} />
        <View style={styles.caseContent}>
          <View style={styles.caseTopRow}>
            <Text style={[styles.conditionName, { color: colors.foreground }]} numberOfLines={1}>
              {item.diagnosis.conditionName}
            </Text>
            <View style={[styles.severityBadge, { backgroundColor: severity.bgColor }]}>
              <Text style={[styles.severityText, { color: severity.color }]}>{severity.label}</Text>
            </View>
          </View>
          <Text style={[styles.caseDetails, { color: colors.muted }]}>
            {item.patientInfo.sex === "male" ? "Male" : item.patientInfo.sex === "female" ? "Female" : "Other"}, {item.patientInfo.age} years · {item.patientInfo.bodyArea.replace("_", " ")}
          </Text>
          <View style={styles.caseBottomRow}>
            <Text style={[styles.caseDate, { color: colors.muted }]}>{dateStr}</Text>
            {item.followUpStatus === "pending" && (
              <View style={[styles.followUpBadge, { backgroundColor: "#FFF8E1" }]}>
                <Text style={[styles.followUpText, { color: "#E6A800" }]}>Follow-up</Text>
              </View>
            )}
          </View>
        </View>
        <IconSymbol name="chevron.right" size={18} color={colors.muted} />
      </Pressable>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Case History</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>{state.cases.length} total cases</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <IconSymbol name="magnifyingglass" size={18} color={colors.muted} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search conditions or notes..."
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="done"
        />
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        <FlatList
          data={FILTERS}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setActiveFilter(item.key)}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor: activeFilter === item.key ? colors.primary : colors.surface,
                  borderColor: activeFilter === item.key ? colors.primary : colors.border,
                },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: activeFilter === item.key ? "#FFFFFF" : colors.muted },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {/* Cases List */}
      <FlatList
        data={filteredCases}
        keyExtractor={(item) => item.id}
        renderItem={renderCaseItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol name="clock.fill" size={40} color={colors.muted} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Cases Found</Text>
            <Text style={[styles.emptySubtext, { color: colors.muted }]}>
              {search ? "Try a different search term." : "Complete your first assessment to see it here."}
            </Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 8, gap: 2 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14 },
  searchBar: { flexDirection: "row", alignItems: "center", marginHorizontal: 20, marginTop: 16, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, padding: 0 },
  filterRow: { marginTop: 12 },
  filterContent: { paddingHorizontal: 20, gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: "600" },
  listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
  caseCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, marginBottom: 10, overflow: "hidden" },
  severityStripe: { width: 4, alignSelf: "stretch" },
  caseContent: { flex: 1, padding: 14, gap: 4 },
  caseTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  conditionName: { fontSize: 15, fontWeight: "600", flex: 1, marginRight: 8 },
  severityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  severityText: { fontSize: 11, fontWeight: "600" },
  caseDetails: { fontSize: 13 },
  caseBottomRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  caseDate: { fontSize: 12 },
  followUpBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  followUpText: { fontSize: 11, fontWeight: "600" },
  emptyContainer: { alignItems: "center", paddingVertical: 48, gap: 10 },
  emptyTitle: { fontSize: 17, fontWeight: "600" },
  emptySubtext: { fontSize: 14, textAlign: "center", maxWidth: 240 },
});
