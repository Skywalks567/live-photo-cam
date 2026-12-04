import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { cameraControlStyles as styles } from '@/components/camera/cameraControls.styles';
import type { LiveDurationOption } from '@/types/livePhoto';

interface CameraTopBarProps {
  torch: boolean;
  nightMode: boolean;
  showGrid: boolean;
  durationSeconds: LiveDurationOption;
  isRecording: boolean;
  busy: boolean;
  onToggleTorch: () => void;
  onToggleNightMode: () => void;
  onToggleGrid: () => void;
}

export function CameraTopBar({
  torch, nightMode, showGrid, durationSeconds, isRecording, busy,
  onToggleTorch, onToggleNightMode, onToggleGrid,
}: CameraTopBarProps) {
  return (
    <View style={styles.topBar}>
      <View style={styles.topLeft}>
        <Pressable
          style={[styles.iconCircle, torch && styles.iconCircleActive]}
          onPress={onToggleTorch}
          disabled={busy}>
          <Ionicons
            name={torch ? 'flash' : 'flash-off'}
            size={18}
            color={torch ? '#0f172a' : '#e2e8f0'}
          />
        </Pressable>
        <View style={styles.ratioChip}>
          <Text style={styles.ratioText}>16:9</Text>
        </View>
      </View>

      <View style={[styles.livePill, isRecording && styles.livePillRecording]}>
        <View style={[styles.liveDot, isRecording && styles.liveDotRecording]} />
        <Text style={styles.livePillText}>
          {isRecording ? 'Merekam...' : `Live ${durationSeconds.toFixed(1)}d`}
        </Text>
      </View>

      <View style={styles.topLeft}>
        <Pressable
          style={[styles.iconCircle, nightMode && styles.iconCircleActive]}
          onPress={onToggleNightMode}
          disabled={busy}>
          <Ionicons
            name={nightMode ? 'moon' : 'moon-outline'}
            size={17}
            color={nightMode ? '#0f172a' : '#e2e8f0'}
          />
        </Pressable>
        <Pressable
          style={[styles.iconCircle, showGrid && styles.iconCircleActive]}
          onPress={onToggleGrid}>
          <Ionicons
            name={showGrid ? 'grid' : 'grid-outline'}
            size={17}
            color={showGrid ? '#0f172a' : '#e2e8f0'}
          />
        </Pressable>
      </View>
    </View>
  );
}
