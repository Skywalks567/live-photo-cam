import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { cameraControlStyles as styles } from '@/components/camera/cameraControls.styles';
import type { LiveDurationOption, LivePhotoRecord, TargetFpsOption } from '@/types/livePhoto';

const DURATION_OPTIONS: LiveDurationOption[] = [1.5, 2, 3];

interface CameraBottomBarProps {
  targetFps: TargetFpsOption;
  nightMode: boolean;
  durationSeconds: LiveDurationOption;
  cameraReady: boolean;
  isRecording: boolean;
  latestPhoto: LivePhotoRecord | null;
  photoCount: number;
  statusMessage: string | null;
  onSelectDuration: (d: LiveDurationOption) => void;
  onSelectFps: (fps: TargetFpsOption) => void;
  onToggleNightMode: () => void;
  onFlipCamera: () => void;
  onOpenGallery: () => void;
  onCapture: () => void;
}

export function CameraBottomBar({
  targetFps, nightMode, durationSeconds, cameraReady, isRecording,
  latestPhoto, photoCount, statusMessage,
  onSelectDuration, onSelectFps, onToggleNightMode, onFlipCamera, onOpenGallery, onCapture,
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
          {([30, 60] as TargetFpsOption[]).map((fps) => {
            const active = !nightMode && targetFps === fps;
            return (
              <Pressable
                key={fps}
                style={[styles.modeTab, active && styles.modeTabActive]}
                onPress={() => { if (nightMode) onToggleNightMode(); onSelectFps(fps); }}
                disabled={isRecording}>
                <Text style={[styles.modeTabText, active && styles.modeTabTextActive]}>{fps} FPS</Text>
              </Pressable>
            );
          })}
          <Pressable
            style={[styles.modeTab, nightMode && styles.modeTabActive]}
            onPress={onToggleNightMode}
            disabled={isRecording}>
            <Text style={[styles.modeTabText, nightMode && styles.modeTabTextActive]}>🌙 Malam</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
