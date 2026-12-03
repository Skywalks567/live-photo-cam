import type { CameraMode, CameraType, CameraView } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';

import {
  listLivePhotos,
  saveHybridLivePhotoCapture,
  saveLivePhotoCapture,
} from '@/services/livePhotoStorage';
import type { CaptureStrategy, LivePhotoRecord } from '@/types/livePhoto';

const LIVE_DURATION_SECONDS = 2;

export function useLivePhotoCamera() {
  const cameraRef = useRef<CameraView>(null);
  const modeReadyResolverRef = useRef<(() => void) | null>(null);

  const [facing, setFacing] = useState<CameraType>('back');
  const [torch, setTorch] = useState(false);
  const [strategy, setStrategy] = useState<CaptureStrategy>('hybrid');
  const [cameraMode, setCameraMode] = useState<CameraMode>('picture');
  const [cameraReady, setCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [latestPhoto, setLatestPhoto] = useState<LivePhotoRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      setLatestPhoto(listLivePhotos()[0] ?? null);
    }, [])
  );

  const switchCameraMode = (nextMode: CameraMode) =>
    new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        modeReadyResolverRef.current = null;
        setTimeout(resolve, 150);
      };
      modeReadyResolverRef.current = finish;
      setCameraMode(nextMode);
      setTimeout(finish, 700);
    });

  const toggleStrategy = () => {
    const next: CaptureStrategy = strategy === 'hybrid' ? 'video' : 'hybrid';
    setStrategy(next);
    setCameraMode(next === 'hybrid' ? 'picture' : 'video');
  };

  const handleCapture = async () => {
    if (!cameraRef.current || !cameraReady || isProcessing) return;
    if (isRecording) {
      cameraRef.current.stopRecording();
      return;
    }

    const startedAt = Date.now();
    try {
      let tempPhotoUri: string | null = null;
      if (strategy === 'hybrid') {
        setIsProcessing(true);
        setStatusMessage('Memotret foto tajam...');
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.95 });
        if (!photo?.uri) return setStatusMessage(null);
        tempPhotoUri = photo.uri;
        setStatusMessage('Menyiapkan klip gerak...');
        await switchCameraMode('video');
      }

      setIsProcessing(false);
      setIsRecording(true);
      setStatusMessage('Merekam klip Live...');
      const recorded = await cameraRef.current.recordAsync({ maxDuration: LIVE_DURATION_SECONDS });

      setIsRecording(false);
      if (strategy === 'hybrid') await switchCameraMode('picture');
      if (!recorded?.uri) return setStatusMessage(null);

      setIsProcessing(true);
      setStatusMessage('Mengemas Motion Photo...');
      const elapsedMs = Math.max(500, Date.now() - startedAt);
      const saved = tempPhotoUri
        ? await saveHybridLivePhotoCapture(tempPhotoUri, recorded.uri, elapsedMs)
        : await saveLivePhotoCapture(recorded.uri, elapsedMs);

      setLatestPhoto(saved);
      setStatusMessage('Tersimpan ke Galeri & WhatsApp siap');
      setTimeout(() => setStatusMessage(null), 2000);
    } catch (error) {
      Alert.alert('Gagal Mengambil Live Photo', error instanceof Error ? error.message : 'Gagal merekam Live Photo.');
      setStatusMessage(null);
      setCameraMode(strategy === 'hybrid' ? 'picture' : 'video');
    } finally {
      setIsRecording(false);
      setIsProcessing(false);
    }
  };

  return {
    cameraRef, facing, torch, strategy, cameraMode, cameraReady,
    isRecording, isProcessing, latestPhoto, statusMessage,
    onCameraReady: () => { setCameraReady(true); modeReadyResolverRef.current?.(); },
    toggleTorch: () => setTorch((p) => !p),
    flipCamera: () => setFacing((p) => (p === 'back' ? 'front' : 'back')),
    toggleStrategy,
    handleCapture,
  };
}

