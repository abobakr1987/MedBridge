import { Text, View, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCaseStore } from "@/lib/case-store";
import { SUPPORTED_LANGUAGES } from "@/lib/types";
import { useState } from "react";

export default function SettingsScreen() {
  const colors = useColors();
  const { state, updateSettings } = useCaseStore();
  const [showLanguages, setShowLanguages] = useState(false);

  function handleLanguageSelect(code: string, label: string) {
    updateSettings({ language: code, languageLabel: label });
    setShowLanguages(false);
  }

  function handleExportData() {
    Alert.alert("Export Data", `${state.cases.length} cases ready for export. This feature will generate a CSV file with all case records.`);
  }

  function handleClearData() {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all case records. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: () => {} },
      ]
    );
  }

  if (showLanguages) {
    return (
      <ScreenContainer>
        <View style={styles.langHeader}>
          <Pressable onPress={() => setShowLanguages(false)} style={({ pressed }) => pressed && { opacity: 0.7 }}>
            <Text style={[styles.langBack, { color: colors.primary }]}>Back</Text>
          </Pressable>
          <Text style={[styles.langTitle, { color: colors.foreground }]}>Select Language</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView contentContainerStyle={styles.langList}>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <Pressable
              key={lang.code}
              onPress={() => handleLanguageSelect(lang.code, lang.label)}
              style={({ pressed }) => [
                styles.langItem,
                { backgroundColor: state.settings.language === lang.code ? colors.primary + "15" : colors.surface, borderColor: state.settings.language === lang.code ? colors.primary : colors.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[styles.langItemText, { color: state.settings.language === lang.code ? colors.primary : colors.foreground }]}>
                {lang.label}
              </Text>
              {state.settings.language === lang.code && (
                <IconSymbol name="checkmark.circle.fill" size={20} color={colors.primary} />
              )}
            </Pressable>
          ))}
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>

        {/* Language Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>LANGUAGE</Text>
          <Pressable
            onPress={() => setShowLanguages(true)}
            style={({ pressed }) => [styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
          >
            <IconSymbol name="globe" size={22} color={colors.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Interface Language</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>{state.settings.languageLabel}</Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </Pressable>
        </View>

        {/* Diagnostic Engine Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>DIAGNOSTIC ENGINE</Text>
          <View style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="stethoscope" size={22} color={colors.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Engine Version</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>{state.settings.modelVersion}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: "#E6F7F0" }]}>
              <Text style={[styles.statusText, { color: "#00A86B" }]}>Ready</Text>
            </View>
          </View>
          <View style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="checkmark.circle.fill" size={22} color="#00A86B" />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Offline Mode</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>All features available offline</Text>
            </View>
          </View>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>DATA MANAGEMENT</Text>
          <View style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="clock.fill" size={22} color={colors.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Stored Cases</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>{state.cases.length} records</Text>
            </View>
          </View>
          <Pressable
            onPress={handleExportData}
            style={({ pressed }) => [styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
          >
            <IconSymbol name="arrow.up.doc.fill" size={22} color={colors.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>Export Cases</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Download as CSV</Text>
            </View>
            <IconSymbol name="chevron.right" size={18} color={colors.muted} />
          </Pressable>
          <Pressable
            onPress={handleClearData}
            style={({ pressed }) => [styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
          >
            <IconSymbol name="xmark.circle.fill" size={22} color={colors.error} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.error }]}>Clear All Data</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Permanently delete all records</Text>
            </View>
          </Pressable>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>ABOUT</Text>
          <View style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <IconSymbol name="cross.case.fill" size={22} color={colors.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingLabel, { color: colors.foreground }]}>MedBridge</Text>
              <Text style={[styles.settingValue, { color: colors.muted }]}>Version 1.0.0</Text>
            </View>
          </View>
        </View>

        {/* Disclaimer */}
        <View style={[styles.disclaimer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <IconSymbol name="exclamationmark.triangle.fill" size={18} color={colors.warning} />
          <Text style={[styles.disclaimerText, { color: colors.muted }]}>
            MedBridge is a clinical decision support tool. It does not replace professional medical judgment. Always refer critical cases to qualified healthcare providers.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 24 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 12, fontWeight: "700", letterSpacing: 1, marginLeft: 4 },
  settingRow: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 14, borderWidth: 1, gap: 12 },
  settingContent: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: "600" },
  settingValue: { fontSize: 13, marginTop: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: "600" },
  disclaimer: { borderRadius: 14, borderWidth: 1, padding: 14, flexDirection: "row", gap: 10, alignItems: "flex-start" },
  disclaimerText: { flex: 1, fontSize: 12, lineHeight: 18 },
  langHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 12 },
  langBack: { fontSize: 16, fontWeight: "600" },
  langTitle: { fontSize: 18, fontWeight: "700" },
  langList: { paddingHorizontal: 20, paddingBottom: 40, gap: 8 },
  langItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderRadius: 12, borderWidth: 1 },
  langItemText: { fontSize: 16, fontWeight: "500" },
});
