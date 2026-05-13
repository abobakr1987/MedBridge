import { useState } from "react";
import { Text, View, Pressable, StyleSheet, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export default function AssessScreen() {
  const colors = useColors();
  const router = useRouter();
  const [isCapturing, setIsCapturing] = useState(false);

  async function handleCameraCapture() {
    if (isCapturing) return;
    setIsCapturing(true);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Camera access is needed to capture patient symptoms.");
        setIsCapturing(false);
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });
      if (!result.canceled && result.assets[0]) {
        router.push({
          pathname: "/patient-form" as any,
          params: { photoUri: result.assets[0].uri },
        });
      }
    } catch (e) {
      Alert.alert("Error", "Failed to capture image. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  }

  async function handleGalleryPick() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Photo library access is needed to import images.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });
      if (!result.canceled && result.assets[0]) {
        router.push({
          pathname: "/patient-form" as any,
          params: { photoUri: result.assets[0].uri },
        });
      }
    } catch (e) {
      Alert.alert("Error", "Failed to pick image. Please try again.");
    }
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>New Assessment</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Capture or import a photo of the affected area for clinical evaluation.
          </Text>
        </View>

        {/* Camera Capture Area */}
        <View style={[styles.captureArea, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.guidePlaceholder, { backgroundColor: colors.background }]}>
            <IconSymbol name="camera.fill" size={56} color={colors.muted} />
            <Text style={[styles.guideText, { color: colors.muted }]}>
              Center the affected area within the frame
            </Text>
          </View>

          {/* Capture Button */}
          <Pressable
            onPress={handleCameraCapture}
            style={({ pressed }) => [
              styles.captureButton,
              { backgroundColor: colors.primary },
              pressed && { transform: [{ scale: 0.95 }], opacity: 0.9 },
            ]}
          >
            <IconSymbol name="camera.fill" size={28} color="#FFFFFF" />
            <Text style={styles.captureButtonText}>Take Photo</Text>
          </Pressable>
        </View>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.muted }]}>or</Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Gallery Import */}
        <Pressable
          onPress={handleGalleryPick}
          style={({ pressed }) => [
            styles.galleryButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed && { opacity: 0.7 },
          ]}
        >
          <IconSymbol name="photo.fill" size={24} color={colors.primary} />
          <Text style={[styles.galleryButtonText, { color: colors.foreground }]}>Import from Gallery</Text>
        </Pressable>

        {/* Tips */}
        <View style={[styles.tipsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.tipsTitle, { color: colors.foreground }]}>Photo Tips</Text>
          <Text style={[styles.tipItem, { color: colors.muted }]}>• Ensure good lighting on the affected area</Text>
          <Text style={[styles.tipItem, { color: colors.muted }]}>• Keep the camera 15–30 cm from the skin</Text>
          <Text style={[styles.tipItem, { color: colors.muted }]}>• Include surrounding healthy skin for comparison</Text>
          <Text style={[styles.tipItem, { color: colors.muted }]}>• Avoid shadows and reflections</Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, gap: 16, paddingTop: 8 },
  header: { gap: 4 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  captureArea: { borderRadius: 20, borderWidth: 1, overflow: "hidden", padding: 16, gap: 16, alignItems: "center" },
  guidePlaceholder: { width: "100%", aspectRatio: 4 / 3, borderRadius: 14, alignItems: "center", justifyContent: "center", gap: 12 },
  guideText: { fontSize: 14, textAlign: "center" },
  captureButton: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16 },
  captureButtonText: { fontSize: 17, fontWeight: "700", color: "#FFFFFF" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 13, fontWeight: "500" },
  galleryButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  galleryButtonText: { fontSize: 16, fontWeight: "600" },
  tipsCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 6 },
  tipsTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  tipItem: { fontSize: 13, lineHeight: 18 },
});
