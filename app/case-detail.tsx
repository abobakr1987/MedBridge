import { Text, View, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCaseStore } from "@/lib/case-store";
import { SEVERITY_CONFIG } from "@/lib/types";

export default function CaseDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, updateCase, deleteCase } = useCaseStore();

  const caseRecord = state.cases.find((c) => c.id === id);

  if (!caseRecord) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.muted }]}>Case not found</Text>
          <Pressable onPress={() => router.back()} style={({ pressed }) => pressed && { opacity: 0.7 }}>
            <Text style={[styles.backLink, { color: colors.primary }]}>Go Back</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const severity = SEVERITY_CONFIG[caseRecord.diagnosis.severity];
  const date = new Date(caseRecord.createdAt);
  const dateStr = date.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  function handleToggleFollowUp() {
    const newStatus = caseRecord!.followUpStatus === "pending" ? "completed" : "pending";
    updateCase(caseRecord!.id, { followUpStatus: newStatus });
  }

  function handleDelete() {
    Alert.alert("Delete Case", "Are you sure you want to permanently delete this case?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteCase(caseRecord!.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={({ pressed }) => pressed && { opacity: 0.7 }}>
            <Text style={[styles.backText, { color: colors.primary }]}>Back</Text>
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Case Details</Text>
          <Pressable onPress={handleDelete} style={({ pressed }) => pressed && { opacity: 0.7 }}>
            <IconSymbol name="xmark.circle.fill" size={22} color={colors.error} />
          </Pressable>
        </View>

        {/* Date */}
        <Text style={[styles.dateText, { color: colors.muted }]}>{dateStr}</Text>

        {/* Severity Banner */}
        <View style={[styles.severityBanner, { backgroundColor: severity.bgColor }]}>
          <View style={[styles.severityDot, { backgroundColor: severity.color }]} />
          <View style={styles.severityContent}>
            <Text style={[styles.severityLabel, { color: severity.color }]}>{severity.label}</Text>
            <Text style={[styles.conditionName, { color: colors.foreground }]}>{caseRecord.diagnosis.conditionName}</Text>
          </View>
        </View>

        {/* Follow-up Status */}
        {caseRecord.diagnosis.referralRequired && (
          <Pressable
            onPress={handleToggleFollowUp}
            style={({ pressed }) => [
              styles.followUpCard,
              {
                backgroundColor: caseRecord.followUpStatus === "completed" ? "#E6F7F0" : "#FFF8E1",
                borderColor: caseRecord.followUpStatus === "completed" ? "#00A86B" : "#E6A800",
              },
              pressed && { opacity: 0.7 },
            ]}
          >
            <IconSymbol
              name={caseRecord.followUpStatus === "completed" ? "checkmark.circle.fill" : "exclamationmark.triangle.fill"}
              size={20}
              color={caseRecord.followUpStatus === "completed" ? "#00A86B" : "#E6A800"}
            />
            <View style={styles.followUpContent}>
              <Text
                style={[
                  styles.followUpTitle,
                  { color: caseRecord.followUpStatus === "completed" ? "#00A86B" : "#E6A800" },
                ]}
              >
                {caseRecord.followUpStatus === "completed" ? "Follow-up Completed" : "Follow-up Pending"}
              </Text>
              <Text style={[styles.followUpSubtext, { color: colors.muted }]}>
                Tap to mark as {caseRecord.followUpStatus === "completed" ? "pending" : "completed"}
              </Text>
            </View>
          </Pressable>
        )}

        {/* Photo */}
        {caseRecord.photoUri ? (
          <View style={[styles.photoCard, { borderColor: colors.border }]}>
            <Image source={{ uri: caseRecord.photoUri }} style={styles.photoImage} contentFit="cover" />
          </View>
        ) : null}

        {/* Description */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Clinical Description</Text>
          <Text style={[styles.cardBody, { color: colors.muted }]}>{caseRecord.diagnosis.description}</Text>
        </View>

        {/* Recommended Actions */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Recommended Actions</Text>
          {caseRecord.diagnosis.recommendedActions.map((action, i) => (
            <View key={i} style={styles.actionRow}>
              <View style={[styles.actionNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.actionNumberText}>{i + 1}</Text>
              </View>
              <Text style={[styles.actionText, { color: colors.foreground }]}>{action}</Text>
            </View>
          ))}
        </View>

        {/* Patient Info */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Patient Information</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Age</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>{caseRecord.patientInfo.age} years</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Sex</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {caseRecord.patientInfo.sex.charAt(0).toUpperCase() + caseRecord.patientInfo.sex.slice(1)}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Body Area</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {caseRecord.patientInfo.bodyArea.replace("_", " ")}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Duration</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {caseRecord.patientInfo.symptomDuration.replace(/_/g, " ")}
              </Text>
            </View>
          </View>
          {caseRecord.patientInfo.notes ? (
            <View style={styles.notesSection}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Notes</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>{caseRecord.patientInfo.notes}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  emptyText: { fontSize: 16 },
  backLink: { fontSize: 16, fontWeight: "600" },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8 },
  backText: { fontSize: 16, fontWeight: "600" },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  dateText: { fontSize: 13 },
  severityBanner: { borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  severityDot: { width: 14, height: 14, borderRadius: 7 },
  severityContent: { flex: 1 },
  severityLabel: { fontSize: 13, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  conditionName: { fontSize: 20, fontWeight: "800", marginTop: 2 },
  followUpCard: { borderRadius: 14, borderWidth: 1.5, padding: 14, flexDirection: "row", gap: 10, alignItems: "center" },
  followUpContent: { flex: 1 },
  followUpTitle: { fontSize: 15, fontWeight: "700" },
  followUpSubtext: { fontSize: 12, marginTop: 1 },
  photoCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  photoImage: { width: "100%", aspectRatio: 4 / 3 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  cardBody: { fontSize: 14, lineHeight: 22 },
  actionRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  actionNumber: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionNumberText: { fontSize: 12, fontWeight: "700", color: "#FFFFFF" },
  actionText: { flex: 1, fontSize: 14, lineHeight: 20 },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  infoItem: { width: "45%", gap: 2 },
  infoLabel: { fontSize: 12, fontWeight: "600" },
  infoValue: { fontSize: 15, fontWeight: "500" },
  notesSection: { gap: 2, marginTop: 4 },
});
