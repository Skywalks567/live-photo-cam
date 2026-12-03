import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { cameraControlStyles as styles } from '@/components/camera/cameraControls.styles';
import type { LiveDurationOption, LivePhotoRecord, TargetFpsOption } from '@/types/livePhoto';

const DURATION_OPTIONS: LiveDurationOption[] = [1.5, 2, 3];

interface CameraBottomBarProps {
  targetFps: TargetFpsOption;
  durationSeconds: LiveDurationOption;
  cameraReady: boolean;
  isRecording: boolean;
  latestPhoto: LivePhotoRecord | null;
  photoCount: number;
  statusMessage: string | null;
  onSelectDuration: (d: LiveDurationOption) => void;
  onSelectFps: (fps: TargetFpsOption) => void;
  onFlipCamera: () => void;
  onOpenGallery: () => void;
  onCapture: () => void;
}

export function CameraBottomBar({
  targetFps, durationSeconds, cameraReady, isRecording,
  latestPhoto, photoCount, statusMessage,
  onSelectDuration, onSelectFps, onFlipCamera, onOpenGallery, onCapture,
}: CameraBottomBarProps) {
  return (
    <View>
      <View style={styles.durationRow}>
        {DURATION_OPTIONS.map((opt) => {
          const active = durationSeconds === opt;
          return (
            <Pressable
              key={opt}
              style={[styles.durationPill, active && styles.durationPillActive]}
              onPress={() => onSelectDuration(opt)}
              disabled={isRecording}>
              <Text style={[styles.durationText, active && styles.durationTextActive]}>
                {opt.toFixed(1)}d
              </Text>
            </Pressable>
          );
        })}
      </View>

      {statusMessage ? (
        <View style={styles.statusToast}>
          <Text style={styles.statusText}>{statusMessage}</Text>
        </View>
      ) : null}

      <View style={styles.bottomSection}>
        <View style={styles.shutterRow}>
          <Pressable style={styles.thumbBtn} onPress={onOpenGallery}>
            {latestPhoto ? (
              <Image source={{ uri: latestPhoto.motionPhotoUri }} style={styles.thumbImg} contentFit="cover" />
            ) : (
              <Text style={styles.thumbEmpty}>Galeri</Text>
            )}
            {photoCount > 0 ? (
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{photoCount}</Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            style={[
              styles.shutterOuter,
              isRecording && styles.shutterOuterRec,
              !cameraReady && styles.shutterDisabled,
            ]}
            onPress={onCapture}
            disabled={!cameraReady || isRecording}>
            {isRecording ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <View style={styles.shutterInner}>
                <View style={styles.shutterRing} />
              </View>
            )}
          </Pressable>

          <Pressable style={styles.iconCircle} onPress={onFlipCamera} disabled={isRecording}>
            <Text style={styles.iconText}>⟲</Text>
          </Pressable>
        </View>

        <View style={styles.modeBar}>
          <Pressable
            style={[styles.modeTab, targetFps === 30 && styles.modeTabActive]}
            onPress={() => onSelectFps(30)}
            disabled={isRecording}>
            <Text style={[styles.modeTabText, targetFps === 30 && styles.modeTabTextActive]}>
              30 FPS
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeTab, targetFps === 60 && styles.modeTabActive]}
            onPress={() => onSelectFps(60)}
            disabled={isRecording}>
            <Text style={[styles.modeTabText, targetFps === 60 && styles.modeTabTextActive]}>
              60 FPS
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
