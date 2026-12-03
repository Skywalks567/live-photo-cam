import type { CameraType } from 'expo-camera';
import { Pressable, Text, View } from 'react-native';

import { cameraControlStyles as styles } from '@/components/camera/cameraControls.styles';
import type { LiveDurationOption } from '@/types/livePhoto';

interface CameraTopBarProps {
  facing: CameraType;
  torch: boolean;
  showGrid: boolean;
  durationSeconds: LiveDurationOption;
  isRecording: boolean;
  busy: boolean;
  onToggleTorch: () => void;
  onToggleGrid: () => void;
}

export function CameraTopBar({
  facing, torch, showGrid, durationSeconds, isRecording, busy, onToggleTorch, onToggleGrid,
}: CameraTopBarProps) {
  return (
    <View style={styles.topBar}>
      <View style={styles.topLeft}>
        <Pressable
          style={[styles.iconCircle, torch && styles.iconCircleActive]}
          onPress={onToggleTorch}
          disabled={facing === 'front' || busy}>
          <Text style={[styles.iconText, torch && styles.iconTextActive]}>
            {facing === 'front' ? '-' : '⚡'}
          </Text>
        </Pressable>
        <View style={styles.ratioChip}>
          <Text style={styles.ratioText}>9:16</Text>
        </View>
      </View>

      <View style={[styles.livePill, isRecording && styles.livePillRecording]}>
        <View style={[styles.liveDot, isRecording && styles.liveDotRecording]} />
        <Text style={styles.livePillText}>
          {isRecording ? 'Merekam...' : `Live ${durationSeconds.toFixed(1)}d`}
        </Text>
      </View>

      <Pressable
        style={[styles.iconCircle, showGrid && styles.iconCircleActive]}
        onPress={onToggleGrid}>
        <Text style={[styles.iconText, showGrid && styles.iconTextActive]}>⊞</Text>
      </Pressable>
    </View>
  );
}

