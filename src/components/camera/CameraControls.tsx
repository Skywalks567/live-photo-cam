import type { CameraType } from 'expo-camera';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cameraControlStyles as styles } from '@/components/camera/cameraControls.styles';
import type { CaptureStrategy, LivePhotoRecord } from '@/types/livePhoto';

interface CameraControlsProps {
  facing: CameraType;
  torch: boolean;
  strategy: CaptureStrategy;
  cameraReady: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  latestPhoto: LivePhotoRecord | null;
  statusMessage: string | null;
  onToggleTorch: () => void;
  onToggleStrategy: () => void;
  onFlipCamera: () => void;
  onOpenGallery: () => void;
  onCapture: () => void;
}

export function CameraControls({
  facing,
  torch,
  strategy,
  cameraReady,
  isRecording,
  isProcessing,
  latestPhoto,
  statusMessage,
  onToggleTorch,
  onToggleStrategy,
  onFlipCamera,
  onOpenGallery,
  onCapture,
}: CameraControlsProps) {
  const busy = isRecording || isProcessing;

  return (
    <SafeAreaView style={styles.overlay} pointerEvents="box-none">
      <View style={styles.topBar}>
        <Pressable
          style={[styles.pillButton, torch && styles.pillButtonActive]}
          onPress={onToggleTorch}
          disabled={facing === 'front' || busy}>
          <Text style={styles.pillText}>
            {facing === 'front' ? 'Flash -' : torch ? 'Flash On' : 'Flash Off'}
          </Text>
        </Pressable>

        <View style={[styles.liveBadge, isRecording && styles.liveBadgeActive]}>
          <View style={[styles.liveDot, isRecording && styles.liveDotActive]} />
          <Text style={styles.liveText}>{isRecording ? 'RECORDING' : 'LIVE'}</Text>
        </View>

        <Pressable style={styles.pillButton} onPress={onFlipCamera} disabled={busy}>
          <Text style={styles.pillText}>Flip</Text>
        </Pressable>
      </View>

      <View style={styles.bottomArea}>
        {statusMessage ? (
          <View style={styles.statusToast}>
            <Text style={styles.statusText}>{statusMessage}</Text>
          </View>
        ) : null}

        <Pressable style={styles.modeChip} onPress={onToggleStrategy} disabled={busy}>
          <Text style={styles.modeChipText}>
            {strategy === 'hybrid' ? 'Mode: Foto Tajam' : 'Mode: Cepat 1-Take'}
          </Text>
        </Pressable>

        <View style={styles.controlsRow}>
          <Pressable style={styles.thumbnailButton} onPress={onOpenGallery}>
            {latestPhoto ? (
              <Image
                source={{ uri: latestPhoto.motionPhotoUri }}
                style={styles.thumbnailImage}
                contentFit="cover"
              />
            ) : (
              <Text style={styles.thumbnailPlaceholder}>Galeri</Text>
            )}
          </Pressable>

          <Pressable
            style={[
              styles.shutterOuter,
              isRecording && styles.shutterOuterRecording,
              (!cameraReady || isProcessing) && styles.shutterDisabled,
            ]}
            onPress={onCapture}
            disabled={!cameraReady || isProcessing}>
            {isProcessing ? (
              <ActivityIndicator color="#000000" />
            ) : (
              <View
                style={[styles.shutterInner, isRecording && styles.shutterInnerRecording]}
              />
            )}
          </Pressable>

          <View style={styles.spacer} />
        </View>
      </View>
    </SafeAreaView>
  );
}
