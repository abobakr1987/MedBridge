import { FlatList, Text, View, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCaseStore } from "@/lib/case-store";
import { SEVERITY_CONFIG } from "@/lib/types";
import { hapticLight, hapticMedium } from "@/lib/haptics-utils";
import type { CaseRecord } from "@/lib/types";

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, getTodayCases, getPendingFollowUps, getCriticalCases } = useCaseStore();

  const todayCases = getTodayCases();
  const pendingFollowUps = getPendingFollowUps();
  const criticalCases = getCriticalCases();
  const recentCases = state.cases.slice(0, 5);

  function renderCaseItem({ item }: { item: CaseRecord }) {
    const severity = SEVERITY_CONFIG[item.diagnosis.severity];
    const date = new Date(item.createdAt);
    const dateStr = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });

    return (
      <Pressable
        onPress={async () => {
          await hapticLight();
          router.push({ pathname: "/case-detail" as any, params: { id: item.id } });
        }}
        style={({ pressed }) => [styles.caseCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
      >
        <View style={[styles.severityDot, { backgroundColor: severity.color }]} />
        <View style={styles.caseCardContent}>
          <Text style={[styles.caseCondition, { color: colors.foreground }]} numberOfLines={1}>
            {item.diagnosis.conditionName}
          </Text>
          <Text style={[styles.caseSubtext, { color: colors.muted }]}>
            {item.patientInfo.sex === "male" ? "M" : item.patientInfo.sex === "female" ? "F" : "O"}, {item.patientInfo.age}y · {dateStr}
          </Text>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: severity.bgColor }]}>
          <Text style={[styles.severityBadgeText, { color: severity.color }]}>{severity.label}</Text>
        </View>
      </Pressable>
    );
  }

  const headerComponent = (
    <View style={styles.headerContainer}>
      {/* Title Bar */}
      <View style={styles.titleBar}>
        <View>
          <Text style={[styles.appTitle, { color: colors.foreground }]}>MedBridge</Text>
          <Text style={[styles.appSubtitle, { color: colors.muted }]}>Clinical Triage Assistant</Text>
        </View>
      <Pressable
        onPress={async () => {
          await hapticLight();
          router.push("/(tabs)/settings" as any);
        }}
        style={({ pressed }) => [styles.langBadge, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
      >
          <IconSymbol name="globe" size={16} color={colors.primary} />
          <Text style={[styles.langText, { color: colors.primary }]}>{state.settings.languageLabel}</Text>
        </Pressable>
      </View>

      {/* Offline Indicator */}
      <View style={[styles.offlineBanner, { backgroundColor: "#E6F7F0" }]}>
        <IconSymbol name="checkmark.circle.fill" size={16} color="#00A86B" />
        <Text style={[styles.offlineText, { color: "#00A86B" }]}>Offline Ready — All features available</Text>
      </View>

      {/* New Assessment CTA */}
      <Pressable
        onPress={async () => {
          await hapticMedium();
          router.push("/(tabs)/assess");
        }}
        style={({ pressed }) => [styles.ctaButton, { backgroundColor: colors.primary }, pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 }]}
      >
        <IconSymbol name="camera.fill" size={32} color="#FFFFFF" />
        <View style={styles.ctaTextContainer}>
          <Text style={styles.ctaTitle}>New Assessment</Text>
          <Text style={styles.ctaSubtitle}>Capture and analyze symptoms</Text>
        </View>
        <IconSymbol name="chevron.right" size={24} color="#FFFFFF" style={{ opacity: 0.7 }} />
      </Pressable>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>{todayCases.length}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Today</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: colors.warning }]}>{pendingFollowUps.length}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Follow-ups</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: colors.error }]}>{criticalCases.length}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Critical</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statNumber, { color: colors.foreground }]}>{state.cases.length}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Total</Text>
        </View>
      </View>

      {/* Recent Cases Header */}
      {recentCases.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Cases</Text>
          <Pressable
            onPress={async () => {
              await hapticLight();
              router.push("/(tabs)/history" as any);
            }}
            style={({ pressed }) => pressed && { opacity: 0.7 }}
          >
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  const emptyComponent = (
    <View style={styles.emptyContainer}>
      <IconSymbol name="stethoscope" size={48} color={colors.muted} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Cases Yet</Text>
      <Text style={[styles.emptySubtext, { color: colors.muted }]}>
        Tap "New Assessment" above to begin your first patient evaluation.
      </Text>
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={recentCases}
        keyExtractor={(item) => item.id}
        renderItem={renderCaseItem}
        ListHeaderComponent={headerComponent}
        ListEmptyComponent={emptyComponent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  headerContainer: { gap: 16, paddingTop: 8, paddingBottom: 8 },
  titleBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  appTitle: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  appSubtitle: { fontSize: 14, marginTop: 2 },
  langBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  langText: { fontSize: 13, fontWeight: "600" },
  offlineBanner: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  offlineText: { fontSize: 13, fontWeight: "600" },
  ctaButton: { flexDirection: "row", alignItems: "center", gap: 16, padding: 20, borderRadius: 20 },
  ctaTextContainer: { flex: 1 },
  ctaTitle: { fontSize: 20, fontWeight: "700", color: "#FFFFFF" },
  ctaSubtitle: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  statNumber: { fontSize: 22, fontWeight: "700" },
  statLabel: { fontSize: 11, fontWeight: "500", marginTop: 2 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  seeAll: { fontSize: 14, fontWeight: "600" },
  caseCard: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  severityDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  caseCardContent: { flex: 1 },
  caseCondition: { fontSize: 15, fontWeight: "600" },
  caseSubtext: { fontSize: 13, marginTop: 2 },
  severityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  severityBadgeText: { fontSize: 12, fontWeight: "600" },
  emptyContainer: { alignItems: "center", paddingVertical: 40, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "600" },
  emptySubtext: { fontSize: 14, textAlign: "center", lineHeight: 20, maxWidth: 260 },
});
