import { useState, useCallback, useEffect } from 'react';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

export interface VoiceRecording {
  uri: string;
  duration: number;
  mimeType: string;
}

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<VoiceRecording | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordingPath, setRecordingPath] = useState<string | null>(null);

  // Initialize audio mode on mount
  useEffect(() => {
    const setupAudio = async () => {
      try {
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
      } catch (error) {
        console.error('Failed to setup audio mode:', error);
      }
    };

    setupAudio();
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const timestamp = Date.now();
      const filename = `voice_note_${timestamp}.m4a`;
      const path = `${FileSystem.documentDirectory}${filename}`;

      // Create recording using native recorder
      const recording = new (require('expo-audio').Recording)();
      
      await recording.prepareToRecordAsync(
        require('expo-audio').RecordingPresets.HIGH_QUALITY
      );
      await recording.startAsync();

      setRecordingPath(path);
      setIsRecording(true);
      setRecordingDuration(0);

      // Store recording instance in state for later use
      (global as any).__currentRecording = recording;

      return recording;
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  }, []);

  const stopRecording = useCallback(async () => {
    if (!isRecording) return null;

    try {
      const recording = (global as any).__currentRecording;
      if (!recording) return null;

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      if (uri) {
        const status = await recording.getStatusAsync();
        const durationMs = status.durationMillis || 0;

        const voiceRecording: VoiceRecording = {
          uri,
          duration: durationMs,
          mimeType: Platform.OS === 'ios' ? 'audio/wav' : 'audio/m4a',
        };

        setRecordedAudio(voiceRecording);
        setIsRecording(false);
        setRecordingDuration(0);
        (global as any).__currentRecording = null;

        return voiceRecording;
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }

    return null;
  }, [isRecording]);

  const deleteRecording = useCallback(() => {
    setRecordedAudio(null);
    setRecordingDuration(0);
  }, []);

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return {
    isRecording,
    recordingDuration,
    recordedAudio,
    startRecording,
    stopRecording,
    deleteRecording,
    formatDuration,
  };
}
