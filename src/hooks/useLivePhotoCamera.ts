import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import {
  CommonResolutions,
  useCameraDevice,
  usePhotoOutput,
  useVideoOutput,
} from 'react-native-vision-camera';

import type { PendingCapture } from '@/components/camera/CaptureReviewModal';
import { listLivePhotos, saveReviewedLivePhoto } from '@/services/livePhotoStorage';
import type { LiveDurationOption, LivePhotoRecord, TargetFpsOption } from '@/types/livePhoto';

const toFileUri = (path: string) => (path.startsWith('file://') ? path : `file://${path}`);

export function useLivePhotoCamera() {
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torch, setTorch] = useState(false);
  const [screenFlash, setScreenFlash] = useState(false);
  const [targetFps, setTargetFps] = useState<TargetFpsOption>(30);
  const [nightMode, setNightMode] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState<LiveDurationOption>(2);
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [pendingCapture, setPendingCapture] = useState<PendingCapture | null>(null);
  const [savingReview, setSavingReview] = useState(false);
  const [latestPhoto, setLatestPhoto] = useState<LivePhotoRecord | null>(null);
  const [photoCount, setPhotoCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const device = useCameraDevice(facing);
  const photoOutput = usePhotoOutput({
    targetResolution: CommonResolutions.FHD_16_9, quality: 1, qualityPrioritization: 'quality',
  });
  const videoOutput = useVideoOutput({
    targetResolution: CommonResolutions.FHD_16_9, targetBitRate: 16_000_000, enableAudio: true,
  });

  useFocusEffect(
    useCallback(() => {
      setIsActive(true);
      const all = listLivePhotos();
      setLatestPhoto(all[0] ?? null);
      setPhotoCount(all.length);
      return () => { setIsActive(false); setTorch(false); setCameraReady(false); };
    }, [])
  );

  const handleCapture = async () => {
    if (!cameraReady || isRecording || !device) return;
    const useScreenFlash = torch && facing === 'front' && !device.hasFlash;
    try {
      setIsRecording(true);
      setStatusMessage('Memotret foto utama...');
      if (useScreenFlash) { setScreenFlash(true); await new Promise((r) => setTimeout(r, 120)); }
      const photo = await photoOutput.capturePhoto({ flashMode: torch && device.hasFlash ? 'on' : 'off' }, {});
      setScreenFlash(false);
      const photoPath = await photo.saveToTemporaryFileAsync();
      photo.dispose();

      setStatusMessage('Merekam klip Live...');
      const recorder = await videoOutput.createRecorder({ maxDuration: durationSeconds });
      const videoPath = await new Promise<string>((resolve, reject) => {
        recorder.startRecording((filePath) => resolve(filePath), (err) => reject(err));
      });
      setStatusMessage(null);
      setPendingCapture({ photoUri: toFileUri(photoPath), videoUri: toFileUri(videoPath), durationSec: durationSeconds });
    } catch (error) {
      setScreenFlash(false);
      Alert.alert('Gagal Mengambil Live Photo', error instanceof Error ? error.message : 'Terjadi kesalahan.');
      setStatusMessage(null);
    } finally {
      setIsRecording(false);
    }
  };

  const handleSaveReview = async (coverMode: 'photo' | 'frame', coverTimeMs: number) => {
    if (!pendingCapture || savingReview) return;
    setSavingReview(true);
    try {
      const saved = await saveReviewedLivePhoto({
        coverMode, photoUri: pendingCapture.photoUri, videoUri: pendingCapture.videoUri,
        coverTimeMs, durationMs: pendingCapture.durationSec * 1000,
      });
      setLatestPhoto(saved);
      setPhotoCount((c) => c + 1);
      setPendingCapture(null);
      setStatusMessage('Tersimpan ke Galeri & WhatsApp siap');
      setTimeout(() => setStatusMessage(null), 2000);
    } catch (error) {
      Alert.alert('Gagal Menyimpan', error instanceof Error ? error.message : 'Terjadi kesalahan.');
    } finally {
      setSavingReview(false);
    }
  };

  return {
    device, photoOutput, videoOutput, facing, torch, screenFlash, targetFps, nightMode,
    durationSeconds, zoom, showGrid, isActive, cameraReady, isRecording, pendingCapture,
    savingReview, latestPhoto, photoCount, statusMessage,
    onCameraReady: () => setCameraReady(true),
    onCameraError: (err: Error) => {
      if (err.message.includes('Camera is not active') || err.message.includes('OperationCanceledException')) return;
      setStatusMessage(err.message.split('\n')[0]);
    },
    toggleTorch: () => setTorch((p) => !p),
    toggleGrid: () => setShowGrid((p) => !p),
    toggleNightMode: () => setNightMode((p) => !p),
    setTargetFps, setDurationSeconds, setZoom,
    flipCamera: () => { setZoom(1); setCameraReady(false); setFacing((p) => (p === 'back' ? 'front' : 'back')); },
    handleCapture, discardReview: () => setPendingCapture(null), saveReview: handleSaveReview,
  };
}
