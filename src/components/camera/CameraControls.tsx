import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { cameraControlStyles as styles } from '@/components/camera/cameraControls.styles';
import type { CaptureStrategy, LiveDurationOption, LivePhotoRecord } from '@/types/livePhoto';

const DURATION_OPTIONS: LiveDurationOption[] = [1.5, 2, 3];

interface CameraBottomBarProps {
  strategy: CaptureStrategy;
  durationSeconds: LiveDurationOption;
  cameraReady: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  latestPhoto: LivePhotoRecord | null;
  photoCount: number;
  statusMessage: string | null;
  onSelectDuration: (d: LiveDurationOption) => void;
  onSelectStrategy: (s: CaptureStrategy) => void;
  onFlipCamera: () => void;
  onOpenGallery: () => void;
  onCapture: () => void;
}

export function CameraBottomBar({
  strategy, durationSeconds, cameraReady, isRecording, isProcessing,
  latestPhoto, photoCount, statusMessage,
  onSelectDuration, onSelectStrategy, onFlipCamera, onOpenGallery, onCapture,
}: CameraBottomBarProps) {
  const busy = isRecording || isProcessing;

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
              disabled={busy}>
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
              (!cameraReady || isProcessing) && styles.shutterDisabled,
            ]}
            onPress={onCapture}
            disabled={!cameraReady || isProcessing}>
            {isProcessing ? (
              <ActivityIndicator color="#0f172a" />
            ) : (
              <View style={[styles.shutterInner, isRecording && styles.shutterInnerRec]}>
                {!isRecording ? <View style={styles.shutterRing} /> : null}
              </View>
            )}
          </Pressable>

          <Pressable style={styles.iconCircle} onPress={onFlipCamera} disabled={busy}>
            <Text style={styles.iconText}>⟲</Text>
          </Pressable>
        </View>

        <View style={styles.modeBar}>
          <Pressable
            style={[styles.modeTab, strategy === 'hybrid' && styles.modeTabActive]}
            onPress={() => onSelectStrategy('hybrid')}
            disabled={busy}>
            <Text style={[styles.modeTabText, strategy === 'hybrid' && styles.modeTabTextActive]}>
              Live Tajam
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeTab, strategy === 'video' && styles.modeTabActive]}
            onPress={() => onSelectStrategy('video')}
            disabled={busy}>
            <Text style={[styles.modeTabText, strategy === 'video' && styles.modeTabTextActive]}>
              1-Take
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
