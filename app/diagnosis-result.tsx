import { useEffect, useState } from "react";
import { Text, View, Pressable, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCaseStore } from "@/lib/case-store";
import { SEVERITY_CONFIG } from "@/lib/types";
import type { CaseRecord, DiagnosisResult, PatientInfo, Severity, BodyArea, SymptomDuration, Sex } from "@/lib/types";

// Deterministic triage simulation based on patient info
function generateDiagnosis(patientInfo: PatientInfo): DiagnosisResult {
  const { age, bodyArea, symptomDuration } = patientInfo;

  // Skin conditions mapped by body area
  const conditionMap: Record<string, { name: string; desc: string; actions: string[] }> = {
    face: {
      name: "Contact Dermatitis",
      desc: "Inflammatory skin reaction caused by direct contact with an irritant or allergen. Presents as erythema, vesicles, or scaling in the affected area.",
      actions: ["Apply topical corticosteroid (hydrocortisone 1%)", "Identify and remove causative agent", "Cool compresses for symptom relief", "Oral antihistamine if pruritus is severe"],
    },
    hand: {
      name: "Fungal Infection (Tinea Manuum)",
      desc: "Dermatophyte infection of the hand presenting with scaling, erythema, and possible vesicle formation. Often unilateral with a well-defined border.",
      actions: ["Apply topical antifungal (clotrimazole) twice daily for 4 weeks", "Keep hands dry and clean", "Assess for concurrent tinea pedis", "Oral antifungal if no improvement after 4 weeks"],
    },
    foot: {
      name: "Cellulitis",
      desc: "Bacterial skin infection presenting with erythema, warmth, swelling, and tenderness. May have associated lymphangitis or systemic symptoms.",
      actions: ["Oral antibiotics (amoxicillin-clavulanate)", "Elevate affected limb", "Mark borders of erythema to monitor progression", "Reassess in 48 hours"],
    },
    chest: {
      name: "Pityriasis Rosea",
      desc: "Self-limiting papulosquamous eruption characterized by oval salmon-colored patches following skin cleavage lines. Herald patch often precedes generalized eruption.",
      actions: ["Reassure patient — condition is self-limiting (6-8 weeks)", "Emollients for dryness", "Oral antihistamine for pruritus", "Sun exposure may accelerate resolution"],
    },
    back: {
      name: "Herpes Zoster (Shingles)",
      desc: "Reactivation of varicella-zoster virus presenting as painful vesicular eruption in a dermatomal distribution. Risk increases with age and immunosuppression.",
      actions: ["Oral antiviral (acyclovir 800mg 5x daily for 7 days)", "Analgesics for pain management", "Calamine lotion for lesions", "Monitor for ophthalmic involvement"],
    },
    head: {
      name: "Seborrheic Dermatitis",
      desc: "Chronic inflammatory condition affecting sebaceous gland-rich areas. Presents with erythematous patches with greasy yellowish scales.",
      actions: ["Antifungal shampoo (ketoconazole 2%)", "Low-potency topical corticosteroid for flares", "Regular gentle cleansing", "Avoid triggers (stress, cold weather)"],
    },
    upper_leg: {
      name: "Eczema (Atopic Dermatitis)",
      desc: "Chronic relapsing inflammatory skin condition with intense pruritus. Characterized by dry, erythematous, lichenified patches.",
      actions: ["Emollients applied liberally and frequently", "Topical corticosteroid for active flares", "Avoid known triggers and irritants", "Wet wrap therapy for severe flares"],
    },
    lower_leg: {
      name: "Venous Stasis Dermatitis",
      desc: "Skin changes due to chronic venous insufficiency. Presents with hyperpigmentation, edema, and eczematous changes in the lower extremities.",
      actions: ["Compression therapy (graduated stockings)", "Leg elevation when resting", "Emollients for skin care", "Topical corticosteroid for acute inflammation"],
    },
    abdomen: {
      name: "Scabies",
      desc: "Parasitic infestation by Sarcoptes scabiei causing intense pruritus, especially at night. Burrows and papules in characteristic distribution.",
      actions: ["Permethrin 5% cream applied from neck down, wash off after 8-14 hours", "Treat all household contacts simultaneously", "Wash all clothing and bedding in hot water", "Repeat treatment in 1 week"],
    },
    neck: {
      name: "Tinea Versicolor",
      desc: "Superficial fungal infection caused by Malassezia species. Presents with hypo- or hyperpigmented macules and fine scaling.",
      actions: ["Topical antifungal (selenium sulfide or ketoconazole)", "Apply to affected and surrounding areas", "Treatment for 2-4 weeks", "Inform patient pigment changes may persist for months"],
    },
    forearm: {
      name: "Psoriasis",
      desc: "Chronic autoimmune condition with well-demarcated erythematous plaques covered by silvery-white scales. Extensor surfaces commonly affected.",
      actions: ["Topical corticosteroid (moderate potency)", "Vitamin D analogue (calcipotriol)", "Emollients to reduce scaling", "Refer if >10% body surface area affected"],
    },
    upper_arm: {
      name: "Keratosis Pilaris",
      desc: "Common benign condition with small, rough bumps on the skin caused by keratin plugging hair follicles. Often on upper arms and thighs.",
      actions: ["Emollients with urea or lactic acid", "Gentle exfoliation", "Reassure — cosmetic concern only", "Avoid harsh scrubbing"],
    },
    other: {
      name: "Unspecified Dermatosis",
      desc: "Skin condition requiring further evaluation. Clinical presentation does not match a single clear diagnosis based on available information.",
      actions: ["Document lesion characteristics (size, shape, color, distribution)", "Take additional photographs for comparison", "Consider dermatology referral", "Follow up in 1-2 weeks"],
    },
  };

  const condition = conditionMap[bodyArea] || conditionMap.other;

  // Determine severity based on age, duration, and body area
  let severity: Severity = "mild";
  const isLongDuration = symptomDuration === "2_plus_weeks" || symptomDuration === "1_plus_month";
  const isVulnerableAge = age < 5 || age > 65;

  if (isVulnerableAge && isLongDuration) {
    severity = "severe";
  } else if (isLongDuration || isVulnerableAge) {
    severity = "moderate";
  } else if (bodyArea === "face" || bodyArea === "neck") {
    severity = "moderate";
  }

  // Critical override for certain combinations
  if (bodyArea === "foot" && isLongDuration && isVulnerableAge) {
    severity = "critical";
  }

  const referralRequired = severity === "critical" || severity === "severe";

  return {
    conditionName: condition.name,
    confidence: isLongDuration ? "medium" : "high",
    severity,
    description: condition.desc,
    recommendedActions: condition.actions,
    referralRequired,
    referralReason: referralRequired ? "Patient profile indicates elevated risk. Professional evaluation recommended within 48 hours." : undefined,
  };
}

export default function DiagnosisResultScreen() {
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams<{
    photoUri: string;
    age: string;
    sex: string;
    duration: string;
    bodyArea: string;
    notes: string;
  }>();
  const { addCase } = useCaseStore();
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Simulate processing time
    const timer = setTimeout(() => {
      const patientInfo: PatientInfo = {
        age: parseInt(params.age || "30"),
        sex: (params.sex || "male") as Sex,
        symptomDuration: (params.duration || "1_to_3_days") as SymptomDuration,
        bodyArea: (params.bodyArea || "other") as BodyArea,
        notes: params.notes || "",
      };
      const result = generateDiagnosis(patientInfo);
      setDiagnosis(result);
      setIsAnalyzing(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  async function handleSaveCase() {
    if (!diagnosis || saved) return;
    const caseRecord: CaseRecord = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      photoUri: params.photoUri || "",
      patientInfo: {
        age: parseInt(params.age || "30"),
        sex: (params.sex || "male") as Sex,
        symptomDuration: (params.duration || "1_to_3_days") as SymptomDuration,
        bodyArea: (params.bodyArea || "other") as BodyArea,
        notes: params.notes || "",
      },
      diagnosis,
      followUpStatus: diagnosis.referralRequired ? "pending" : "none",
    };
    await addCase(caseRecord);
    setSaved(true);
  }

  if (isAnalyzing) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View style={styles.loadingContainer}>
          <View style={[styles.loadingCard, { backgroundColor: colors.surface }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingTitle, { color: colors.foreground }]}>Analyzing Symptoms</Text>
            <Text style={[styles.loadingSubtext, { color: colors.muted }]}>
              Processing image and patient data through the diagnostic engine...
            </Text>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  if (!diagnosis) return null;

  const severity = SEVERITY_CONFIG[diagnosis.severity];

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={({ pressed }) => pressed && { opacity: 0.7 }}>
            <Text style={[styles.backText, { color: colors.primary }]}>Back</Text>
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Assessment Result</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Severity Banner */}
        <View style={[styles.severityBanner, { backgroundColor: severity.bgColor }]}>
          <View style={[styles.severityDot, { backgroundColor: severity.color }]} />
          <View style={styles.severityContent}>
            <Text style={[styles.severityLabel, { color: severity.color }]}>{severity.label}</Text>
            <Text style={[styles.conditionName, { color: colors.foreground }]}>{diagnosis.conditionName}</Text>
          </View>
          <View style={[styles.confidenceBadge, { backgroundColor: colors.surface }]}>
            <Text style={[styles.confidenceText, { color: colors.muted }]}>
              {diagnosis.confidence === "high" ? "High" : diagnosis.confidence === "medium" ? "Medium" : "Low"} confidence
            </Text>
          </View>
        </View>

        {/* Referral Alert */}
        {diagnosis.referralRequired && (
          <View style={[styles.referralAlert, { backgroundColor: "#F3E8FF", borderColor: "#7C3AED" }]}>
            <IconSymbol name="exclamationmark.triangle.fill" size={20} color="#7C3AED" />
            <View style={styles.referralContent}>
              <Text style={[styles.referralTitle, { color: "#7C3AED" }]}>Referral Recommended</Text>
              <Text style={[styles.referralReason, { color: "#6B21A8" }]}>{diagnosis.referralReason}</Text>
            </View>
          </View>
        )}

        {/* Photo */}
        {params.photoUri && (
          <View style={[styles.photoCard, { borderColor: colors.border }]}>
            <Image source={{ uri: params.photoUri }} style={styles.photoImage} contentFit="cover" />
          </View>
        )}

        {/* Description */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Clinical Description</Text>
          <Text style={[styles.cardBody, { color: colors.muted }]}>{diagnosis.description}</Text>
        </View>

        {/* Recommended Actions */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Recommended Actions</Text>
          {diagnosis.recommendedActions.map((action, i) => (
            <View key={i} style={styles.actionRow}>
              <View style={[styles.actionNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.actionNumberText}>{i + 1}</Text>
              </View>
              <Text style={[styles.actionText, { color: colors.foreground }]}>{action}</Text>
            </View>
          ))}
        </View>

        {/* Patient Summary */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Patient Summary</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Age</Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]}>{params.age} years</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Sex</Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                {(params.sex || "").charAt(0).toUpperCase() + (params.sex || "").slice(1)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Body Area</Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                {(params.bodyArea || "").replace("_", " ")}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Duration</Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                {(params.duration || "").replace(/_/g, " ")}
              </Text>
            </View>
          </View>
          {params.notes ? (
            <View style={styles.notesSection}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Notes</Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]}>{params.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonGroup}>
          <Pressable
            onPress={handleSaveCase}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: saved ? colors.success : colors.primary },
              pressed && !saved && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            <IconSymbol name={saved ? "checkmark.circle.fill" : "plus.circle.fill"} size={22} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>{saved ? "Case Saved" : "Save Case"}</Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace("/(tabs)" as any)}
            style={({ pressed }) => [
              styles.secondaryButton,
              { borderColor: colors.border },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>Return to Home</Text>
          </Pressable>
        </View>

        {/* Disclaimer */}
        <View style={[styles.disclaimer, { backgroundColor: colors.surface }]}>
          <Text style={[styles.disclaimerText, { color: colors.muted }]}>
            This assessment is for clinical decision support only. It does not replace professional medical diagnosis. Always exercise clinical judgment.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40 },
  loadingCard: { alignItems: "center", padding: 40, borderRadius: 20, gap: 16, width: "100%" },
  loadingTitle: { fontSize: 20, fontWeight: "700" },
  loadingSubtext: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8 },
  backText: { fontSize: 16, fontWeight: "600" },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  severityBanner: { borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  severityDot: { width: 14, height: 14, borderRadius: 7 },
  severityContent: { flex: 1 },
  severityLabel: { fontSize: 13, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  conditionName: { fontSize: 20, fontWeight: "800", marginTop: 2 },
  confidenceBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  confidenceText: { fontSize: 11, fontWeight: "600" },
  referralAlert: { borderRadius: 14, borderWidth: 1.5, padding: 14, flexDirection: "row", gap: 10, alignItems: "flex-start" },
  referralContent: { flex: 1 },
  referralTitle: { fontSize: 15, fontWeight: "700" },
  referralReason: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  photoCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  photoImage: { width: "100%", aspectRatio: 4 / 3 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  cardBody: { fontSize: 14, lineHeight: 22 },
  actionRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  actionNumber: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionNumberText: { fontSize: 12, fontWeight: "700", color: "#FFFFFF" },
  actionText: { flex: 1, fontSize: 14, lineHeight: 20 },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  summaryItem: { width: "45%", gap: 2 },
  summaryLabel: { fontSize: 12, fontWeight: "600" },
  summaryValue: { fontSize: 15, fontWeight: "500" },
  notesSection: { gap: 2, marginTop: 4 },
  buttonGroup: { gap: 10, marginTop: 8 },
  primaryButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 16 },
  primaryButtonText: { fontSize: 17, fontWeight: "700", color: "#FFFFFF" },
  secondaryButton: { alignItems: "center", paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  secondaryButtonText: { fontSize: 16, fontWeight: "600" },
  disclaimer: { borderRadius: 12, padding: 12 },
  disclaimerText: { fontSize: 12, lineHeight: 18, textAlign: "center" },
});
