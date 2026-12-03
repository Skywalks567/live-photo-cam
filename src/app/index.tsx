import {
  CameraView,
  type CameraType,
  useCameraPermissions,
  useMicrophonePermissions,
} from 'expo-camera';
import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type LivePhotoRecord,
  listLivePhotos,
  saveLivePhotoCapture,
} from '@/services/livePhotoStorage';

const LIVE_DURATION_SECONDS = 2;

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

  const [facing, setFacing] = useState<CameraType>('back');
  const [torch, setTorch] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [latestPhoto, setLatestPhoto] = useState<LivePhotoRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const photos = listLivePhotos();
      setLatestPhoto(photos[0] ?? null);
    }, [])
  );

  const allGranted =
    Boolean(cameraPermission?.granted) &&
    Boolean(micPermission?.granted) &&
    Boolean(mediaPermission?.granted);

  const requestAllPermissions = async () => {
    await requestCameraPermission();
    await requestMicPermission();
    await requestMediaPermission();
  };

  const handleCapture = async () => {
    if (!cameraRef.current || !cameraReady || isProcessing) {
      return;
    }

    if (isRecording) {
      cameraRef.current.stopRecording();
      return;
    }

    const startedAt = Date.now();
    try {
      setIsRecording(true);
      setStatusMessage('Merekam Live Photo...');

      const recorded = await cameraRef.current.recordAsync({
        maxDuration: LIVE_DURATION_SECONDS,
      });

      setIsRecording(false);
      if (!recorded?.uri) {
        setStatusMessage(null);
        return;
      }

      setIsProcessing(true);
      setStatusMessage('Mengemas Motion Photo...');
      const elapsedMs = Math.max(500, Date.now() - startedAt);
      const saved = await saveLivePhotoCapture(recorded.uri, elapsedMs);
      setLatestPhoto(saved);
      setStatusMessage('Tersimpan ke Galeri & WhatsApp siap');
      setTimeout(() => setStatusMessage(null), 2000);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal merekam Live Photo.';
      Alert.alert('Gagal Mengambil Live Photo', message);
      setStatusMessage(null);
    } finally {
      setIsRecording(false);
      setIsProcessing(false);
    }
  };

  if (!cameraPermission || !micPermission || !mediaPermission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  if (!allGranted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>Izin Diperlukan</Text>
        <Text style={styles.permissionBody}>
          Aplikasi membutuhkan akses Kamera, Mikrofon, dan Galeri agar bisa
          merekam Live Photo dan menyimpannya untuk dikirim lewat WhatsApp.
        </Text>
        <Pressable style={styles.permissionButton} onPress={requestAllPermissions}>
          <Text style={styles.permissionButtonText}>Berikan Izin</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        mode="video"
        videoQuality="1080p"
        enableTorch={torch && facing === 'back'}
        onCameraReady={() => setCameraReady(true)}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Pressable
            style={[styles.pillButton, torch && styles.pillButtonActive]}
            onPress={() => setTorch((prev) => !prev)}
            disabled={facing === 'front'}>
            <Text style={styles.pillText}>
              {facing === 'front' ? 'Flash -' : torch ? 'Flash On' : 'Flash Off'}
            </Text>
          </Pressable>

          <View style={[styles.liveBadge, isRecording && styles.liveBadgeActive]}>
            <View style={[styles.liveDot, isRecording && styles.liveDotActive]} />
            <Text style={styles.liveText}>
              {isRecording ? 'RECORDING' : 'LIVE'}
            </Text>
          </View>

          <Pressable
            style={styles.pillButton}
            onPress={() =>
              setFacing((prev) => (prev === 'back' ? 'front' : 'back'))
            }
            disabled={isRecording || isProcessing}>
            <Text style={styles.pillText}>Flip</Text>
          </Pressable>
        </View>

        <View style={styles.bottomArea}>
          {statusMessage ? (
            <View style={styles.statusToast}>
              <Text style={styles.statusText}>{statusMessage}</Text>
            </View>
          ) : null}

          <View style={styles.controlsRow}>
            <Pressable
              style={styles.thumbnailButton}
              onPress={() => router.push('/explore')}>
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
              onPress={handleCapture}
              disabled={!cameraReady || isProcessing}>
              {isProcessing ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <View
                  style={[
                    styles.shutterInner,
                    isRecording && styles.shutterInnerRecording,
                  ]}
                />
              )}
            </Pressable>

            <View style={styles.spacer} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centered: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 96,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  pillButtonActive: {
    backgroundColor: 'rgba(250, 204, 21, 0.85)',
    borderColor: '#facc15',
  },
  pillText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  liveBadgeActive: {
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#facc15',
  },
  liveDotActive: {
    backgroundColor: '#ffffff',
  },
  liveText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  bottomArea: {
    alignItems: 'center',
    gap: 16,
  },
  statusToast: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '500',
  },
  controlsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  thumbnailButton: {
    width: 54,
    height: 54,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  shutterOuterRecording: {
    borderColor: '#ef4444',
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#ffffff',
  },
  shutterInnerRecording: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#ef4444',
  },
  spacer: {
    width: 54,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#09090b',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  permissionTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  permissionBody: {
    color: '#a1a1aa',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  permissionButton: {
    marginTop: 8,
    backgroundColor: '#facc15',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  permissionButtonText: {
    color: '#09090b',
    fontSize: 15,
    fontWeight: '700',
  },
});
