import { useState } from "react";
import { Text, View, Pressable, StyleSheet, ScrollView, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { BODY_AREAS, SYMPTOM_DURATIONS } from "@/lib/types";
import type { Sex, BodyArea, SymptomDuration } from "@/lib/types";

export default function PatientFormScreen() {
  const colors = useColors();
  const router = useRouter();
  const { photoUri } = useLocalSearchParams<{ photoUri: string }>();

  const [age, setAge] = useState("");
  const [sex, setSex] = useState<Sex>("male");
  const [duration, setDuration] = useState<SymptomDuration>("1_to_3_days");
  const [bodyArea, setBodyArea] = useState<BodyArea>("other");
  const [notes, setNotes] = useState("");

  function handleAnalyze() {
    if (!age || parseInt(age) <= 0) {
      return;
    }
    router.push({
      pathname: "/diagnosis-result" as any,
      params: {
        photoUri: photoUri || "",
        age,
        sex,
        duration,
        bodyArea,
        notes,
      },
    });
  }

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={({ pressed }) => pressed && { opacity: 0.7 }}>
            <Text style={[styles.backText, { color: colors.primary }]}>Cancel</Text>
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Patient Details</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* Photo Preview */}
        {photoUri && (
          <View style={[styles.photoPreview, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Image source={{ uri: photoUri }} style={styles.photoImage} contentFit="cover" />
          </View>
        )}

        {/* Age */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Patient Age</Text>
          <TextInput
            style={[styles.textInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
            placeholder="Enter age"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            value={age}
            onChangeText={setAge}
            returnKeyType="done"
          />
        </View>

        {/* Sex */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Sex</Text>
          <View style={styles.toggleRow}>
            {(["male", "female", "other"] as Sex[]).map((s) => (
              <Pressable
                key={s}
                onPress={() => setSex(s)}
                style={({ pressed }) => [
                  styles.toggleChip,
                  {
                    backgroundColor: sex === s ? colors.primary : colors.surface,
                    borderColor: sex === s ? colors.primary : colors.border,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={[styles.toggleText, { color: sex === s ? "#FFFFFF" : colors.foreground }]}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Symptom Duration */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Symptom Duration</Text>
          <View style={styles.optionGrid}>
            {SYMPTOM_DURATIONS.map((d) => (
              <Pressable
                key={d.value}
                onPress={() => setDuration(d.value)}
                style={({ pressed }) => [
                  styles.optionChip,
                  {
                    backgroundColor: duration === d.value ? colors.primary : colors.surface,
                    borderColor: duration === d.value ? colors.primary : colors.border,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={[styles.optionText, { color: duration === d.value ? "#FFFFFF" : colors.foreground }]}>
                  {d.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Body Area */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Affected Body Area</Text>
          <View style={styles.optionGrid}>
            {BODY_AREAS.map((b) => (
              <Pressable
                key={b.value}
                onPress={() => setBodyArea(b.value)}
                style={({ pressed }) => [
                  styles.optionChip,
                  {
                    backgroundColor: bodyArea === b.value ? colors.primary : colors.surface,
                    borderColor: bodyArea === b.value ? colors.primary : colors.border,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={[styles.optionText, { color: bodyArea === b.value ? "#FFFFFF" : colors.foreground }]}>
                  {b.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Additional Notes</Text>
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
            placeholder="Describe symptoms, pain level, history..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={4}
            value={notes}
            onChangeText={setNotes}
            textAlignVertical="top"
          />
        </View>

        {/* Analyze Button */}
        <Pressable
          onPress={handleAnalyze}
          style={({ pressed }) => [
            styles.analyzeButton,
            { backgroundColor: age ? colors.primary : colors.muted },
            pressed && age ? { transform: [{ scale: 0.97 }], opacity: 0.9 } : {},
          ]}
        >
          <IconSymbol name="stethoscope" size={22} color="#FFFFFF" />
          <Text style={styles.analyzeButtonText}>Analyze Symptoms</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 40, gap: 20 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8 },
  backText: { fontSize: 16, fontWeight: "600" },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  photoPreview: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  photoImage: { width: "100%", aspectRatio: 4 / 3 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 15, fontWeight: "700" },
  textInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  toggleRow: { flexDirection: "row", gap: 10 },
  toggleChip: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  toggleText: { fontSize: 15, fontWeight: "600" },
  optionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  optionChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  optionText: { fontSize: 14, fontWeight: "500" },
  textArea: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, minHeight: 100 },
  analyzeButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 16, marginTop: 8 },
  analyzeButtonText: { fontSize: 17, fontWeight: "700", color: "#FFFFFF" },
});
