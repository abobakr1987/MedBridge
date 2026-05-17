import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Haptic feedback for light interactions (button taps, toggles)
 */
export async function hapticLight() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}

/**
 * Haptic feedback for medium interactions (form submissions, navigation)
 */
export async function hapticMedium() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}

/**
 * Haptic feedback for heavy interactions (destructive actions)
 */
export async function hapticHeavy() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}

/**
 * Haptic feedback for success notifications
 */
export async function hapticSuccess() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      );
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}

/**
 * Haptic feedback for error notifications
 */
export async function hapticError() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}

/**
 * Haptic feedback for warning notifications
 */
export async function hapticWarning() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Warning
      );
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}

/**
 * Selection haptic (subtle feedback for selection changes)
 */
export async function hapticSelection() {
  if (Platform.OS !== 'web') {
    try {
      await Haptics.selectionAsync();
    } catch (error) {
      console.error('Haptic feedback error:', error);
    }
  }
}
