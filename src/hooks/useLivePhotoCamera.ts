import type { CameraMode, CameraType, CameraView } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { runLivePhotoCaptureSequence } from '@/services/cameraCapture';
import { listLivePhotos } from '@/services/livePhotoStorage';
import type { CaptureStrategy, LivePhotoRecord } from '@/types/livePhoto';
import { pickBestPictureSize } from '@/utils/cameraResolution';

export function useLivePhotoCamera() {
  const cameraRef = useRef<CameraView>(null);
  const modeReadyResolverRef = useRef<(() => void) | null>(null);

  const [facing, setFacing] = useState<CameraType>('back');
  const [torch, setTorch] = useState(false);
  const [strategy, setStrategy] = useState<CaptureStrategy>('hybrid');
  const [cameraMode, setCameraMode] = useState<CameraMode>('picture');
  const [pictureSize, setPictureSize] = useState<string | undefined>(undefined);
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

  const handleCapture = async () => {
    if (!cameraRef.current || !cameraReady || isProcessing) return;
    if (isRecording) {
      cameraRef.current.stopRecording();
      return;
    }

    try {
      const saved = await runLivePhotoCaptureSequence({
        camera: cameraRef.current,
        strategy,
        switchMode: switchCameraMode,
        onStatus: setStatusMessage,
        onPhase: (phase) => {
          setIsRecording(phase === 'recording');
          setIsProcessing(phase === 'processing');
        },
      });
      if (!saved) return setStatusMessage(null);
      setLatestPhoto(saved);
      setStatusMessage('Tersimpan ke Galeri & WhatsApp siap');
      setTimeout(() => setStatusMessage(null), 2000);
    } catch (error) {
      Alert.alert(
        'Gagal Mengambil Live Photo',
        error instanceof Error ? error.message : 'Gagal merekam Live Photo.'
      );
      setStatusMessage(null);
      setCameraMode(strategy === 'hybrid' ? 'picture' : 'video');
    } finally {
      setIsRecording(false);
      setIsProcessing(false);
    }
  };

  const handleCameraReady = async () => {
    setCameraReady(true);
    modeReadyResolverRef.current?.();
    if (cameraMode === 'picture' && cameraRef.current) {
      try {
        const best = pickBestPictureSize(
          await cameraRef.current.getAvailablePictureSizesAsync()
        );
        if (best) setPictureSize(best);
      } catch {
        // Ignore if device does not report picture sizes
      }
    }
  };

  return {
    cameraRef, facing, torch, strategy, cameraMode, pictureSize, cameraReady,
    isRecording, isProcessing, latestPhoto, statusMessage,
    onCameraReady: handleCameraReady,
    toggleTorch: () => setTorch((p) => !p),
    flipCamera: () => { setPictureSize(undefined); setFacing((p) => (p === 'back' ? 'front' : 'back')); },
    toggleStrategy: () => {
      const next: CaptureStrategy = strategy === 'hybrid' ? 'video' : 'hybrid';
      setStrategy(next);
      setCameraMode(next === 'hybrid' ? 'picture' : 'video');
    },
    handleCapture,
  };
}
