import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { useVoiceRecorder, VoiceRecording } from '@/hooks/use-voice-recorder';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';
import { IconSymbol } from './ui/icon-symbol';
import * as Haptics from 'expo-haptics';

interface VoiceNoteRecorderProps {
  onRecordingComplete?: (recording: VoiceRecording) => void;
  disabled?: boolean;
}

export function VoiceNoteRecorder({
  onRecordingComplete,
  disabled = false,
}: VoiceNoteRecorderProps) {
  const colors = useColors();
  const {
    isRecording,
    recordingDuration,
    recordedAudio,
    startRecording,
    stopRecording,
    deleteRecording,
    formatDuration,
  } = useVoiceRecorder();

  const handleStartRecording = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await startRecording();
  };

  const handleStopRecording = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const recording = await stopRecording();
    if (recording && onRecordingComplete) {
      onRecordingComplete(recording);
    }
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deleteRecording();
  };

  return (
    <View className="gap-4">
      {/* Recording Controls */}
      <View className="flex-row gap-3 items-center">
        {isRecording ? (
          <>
            {/* Recording Indicator */}
            <View className="flex-1 flex-row items-center gap-2 bg-error/10 px-4 py-3 rounded-lg border border-error">
              <View className="w-3 h-3 bg-error rounded-full animate-pulse" />
              <Text className="text-sm font-semibold text-error flex-1">
                Recording...
              </Text>
              <Text className="text-xs text-error font-mono">
                {formatDuration(recordingDuration * 1000)}
              </Text>
            </View>

            {/* Stop Recording Button */}
            <Pressable
              onPress={handleStopRecording}
              disabled={disabled}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.error,
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
              className="w-14 h-14 rounded-full items-center justify-center"
            >
              <IconSymbol
                name="paperplane.fill"
                size={24}
                color={colors.background}
              />
            </Pressable>
          </>
        ) : (
          <>
            {/* Start Recording Button */}
            <Pressable
              onPress={handleStartRecording}
              disabled={disabled || !!recordedAudio}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.8 : disabled || recordedAudio ? 0.5 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
              className="flex-1 flex-row items-center justify-center gap-2 py-3 rounded-lg"
            >
              <IconSymbol
                name="paperplane.fill"
                size={18}
                color={colors.background}
              />
              <Text className="text-white font-semibold">Record Note</Text>
            </Pressable>
          </>
        )}
      </View>

      {/* Recorded Audio Display */}
      {recordedAudio && !isRecording && (
        <View className="bg-surface border border-border rounded-lg p-4 gap-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2 flex-1">
              <IconSymbol
                name="paperplane.fill"
                size={16}
                color={colors.primary}
              />
              <Text className="text-sm font-semibold text-foreground flex-1">
                Voice Note
              </Text>
              <Text className="text-xs text-muted">
                {formatDuration(recordedAudio.duration)}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2">
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              className="flex-1 bg-error/10 border border-error rounded-lg py-2 items-center"
            >
              <Text className="text-sm font-semibold text-error">Delete</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
