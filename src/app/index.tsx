import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';

import { CameraBottomBar } from '@/components/camera/CameraControls';
import { CameraTopBar } from '@/components/camera/CameraTopBar';
import { CaptureReviewModal } from '@/components/camera/CaptureReviewModal';
import { PermissionPrompt } from '@/components/camera/PermissionPrompt';
import { ViewfinderOverlay } from '@/components/camera/ViewfinderOverlay';
import { useLivePhotoCamera } from '@/hooks/useLivePhotoCamera';

export default function CameraScreen() {
  const cameraPerm = useCameraPermission();
  const micPerm = useMicrophonePermission();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const cam = useLivePhotoCamera();

  const requestAllPermissions = async () => {
    await cameraPerm.requestPermission();
    await micPerm.requestPermission();
    await requestMediaPermission();
  };

  if (!mediaPermission) {
    return <View style={styles.centered}><ActivityIndicator size="large" color="#ffffff" /></View>;
  }

  const allGranted = cameraPerm.hasPermission && micPerm.hasPermission && mediaPermission.granted;
  if (!allGranted) return <PermissionPrompt onRequestPermissions={requestAllPermissions} />;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <CameraTopBar
        facing={cam.facing}
        torch={cam.torch}
        showGrid={cam.showGrid}
        durationSeconds={cam.durationSeconds}
        isRecording={cam.isRecording}
        busy={cam.isRecording}
        onToggleTorch={cam.toggleTorch}
        onToggleGrid={cam.toggleGrid}
      />

      <View style={styles.viewfinderWrapper}>
        <View style={styles.viewfinderFrame}>
          {cam.device ? (
            <Camera
              style={styles.camera}
              device={cam.device}
              isActive={cam.isActive && !cam.pendingCapture}
              outputs={[cam.photoOutput, cam.videoOutput]}
              constraints={[{ fps: cam.targetFps }]}
              zoom={cam.zoom}
              torchMode={
                cam.cameraReady && cam.isActive && cam.torch && cam.facing === 'back'
                  ? 'on'
                  : undefined
              }
              enableNativeTapToFocusGesture={true}
              resizeMode="cover"
              onPreviewStarted={cam.onCameraReady}
              onError={cam.onCameraError}
            />
          ) : (
            <View style={styles.centered}>
              <ActivityIndicator color="#bfdbfe" />
            </View>
          )}
          <ViewfinderOverlay
            showGrid={cam.showGrid}
            targetFps={cam.targetFps}
            zoom={cam.zoom}
            disabled={cam.isRecording}
            onSelectZoom={cam.setZoom}
          />
        </View>
      </View>

      <CameraBottomBar
        targetFps={cam.targetFps}
        durationSeconds={cam.durationSeconds}
        cameraReady={cam.cameraReady}
        isRecording={cam.isRecording}
        latestPhoto={cam.latestPhoto}
        photoCount={cam.photoCount}
        statusMessage={cam.statusMessage}
        onSelectDuration={cam.setDurationSeconds}
        onSelectFps={cam.setTargetFps}
        onFlipCamera={cam.flipCamera}
        onOpenGallery={() => router.push('/explore')}
        onCapture={cam.handleCapture}
      />

      <CaptureReviewModal
        capture={cam.pendingCapture}
        saving={cam.savingReview}
        onDiscard={cam.discardReview}
        onSave={cam.saveReview}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1120', justifyContent: 'space-between' },
  centered: { flex: 1, backgroundColor: '#0b1120', alignItems: 'center', justifyContent: 'center' },
  viewfinderWrapper: { flex: 1, paddingHorizontal: 12, paddingVertical: 4 },
  viewfinderFrame: {
    flex: 1, width: '100%', borderRadius: 20, overflow: 'hidden',
    backgroundColor: '#111827', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  camera: { flex: 1 },
});
