import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { captureNativeLivePhoto, listLivePhotos } from '@/services/livePhotoStorage';
import type { LiveDurationOption, LivePhotoRecord, TargetFpsOption } from '@/types/livePhoto';

export function useLivePhotoCamera() {
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torch, setTorch] = useState(false);
  const [targetFps, setTargetFps] = useState<TargetFpsOption>(30);
  const [durationSeconds, setDurationSeconds] = useState<LiveDurationOption>(2);
  const [zoom, setZoom] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [latestPhoto, setLatestPhoto] = useState<LivePhotoRecord | null>(null);
  const [photoCount, setPhotoCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const all = listLivePhotos();
      setLatestPhoto(all[0] ?? null);
      setPhotoCount(all.length);
    }, [])
  );

  const handleCapture = async () => {
    if (!cameraReady || isRecording) return;

    try {
      setIsRecording(true);
      setStatusMessage('Merekam Live Photo...');
      const saved = await captureNativeLivePhoto(Math.round(durationSeconds * 1000));
      setLatestPhoto(saved);
      setPhotoCount((c) => c + 1);
      setStatusMessage('Tersimpan ke Galeri & WhatsApp siap');
      setTimeout(() => setStatusMessage(null), 2000);
    } catch (error) {
      Alert.alert(
        'Gagal Mengambil Live Photo',
        error instanceof Error ? error.message : 'Gagal merekam Live Photo.'
      );
      setStatusMessage(null);
    } finally {
      setIsRecording(false);
    }
  };

  return {
    facing,
    torch,
    targetFps,
    durationSeconds,
    zoom,
    showGrid,
    cameraReady,
    isRecording,
    latestPhoto,
    photoCount,
    statusMessage,
    onCameraReady: () => setCameraReady(true),
    toggleTorch: () => setTorch((p) => !p),
    toggleGrid: () => setShowGrid((p) => !p),
    setTargetFps,
    setDurationSeconds,
    setZoom,
    flipCamera: () => {
      setZoom(0);
      setCameraReady(false);
      setFacing((p) => (p === 'back' ? 'front' : 'back'));
    },
    handleCapture,
  };
}
