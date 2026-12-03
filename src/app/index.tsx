import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CameraControls } from '@/components/camera/CameraControls';
import { PermissionPrompt } from '@/components/camera/PermissionPrompt';
import { useLivePhotoCamera } from '@/hooks/useLivePhotoCamera';

export default function CameraScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const camera = useLivePhotoCamera();

  const requestAllPermissions = async () => {
    await requestCameraPermission();
    await requestMicPermission();
    await requestMediaPermission();
  };

  if (!cameraPermission || !micPermission || !mediaPermission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  const allGranted =
    cameraPermission.granted && micPermission.granted && mediaPermission.granted;
  if (!allGranted) {
    return <PermissionPrompt onRequestPermissions={requestAllPermissions} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.previewStage}>
        <CameraView
          ref={camera.cameraRef}
          style={styles.camera}
          facing={camera.facing}
          mode={camera.cameraMode}
          pictureSize={camera.pictureSize}
          videoQuality="1080p"
          videoBitrate={16_000_000}
          autofocus="on"
          enableTorch={camera.torch && camera.facing === 'back'}
          onCameraReady={camera.onCameraReady}
        />
      </View>
      <CameraControls
        facing={camera.facing}
        torch={camera.torch}
        strategy={camera.strategy}
        cameraReady={camera.cameraReady}
        isRecording={camera.isRecording}
        isProcessing={camera.isProcessing}
        latestPhoto={camera.latestPhoto}
        statusMessage={camera.statusMessage}
        onToggleTorch={camera.toggleTorch}
        onToggleStrategy={camera.toggleStrategy}
        onFlipCamera={camera.flipCamera}
        onOpenGallery={() => router.push('/explore')}
        onCapture={camera.handleCapture}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  centered: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewStage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: { width: '100%', aspectRatio: 9 / 16 },
});
