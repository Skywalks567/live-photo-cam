import type { CameraMode, CameraView } from 'expo-camera';

import {
  saveHybridLivePhotoCapture,
  saveLivePhotoCapture,
} from '@/services/livePhotoStorage';
import type { CaptureStrategy, LivePhotoRecord } from '@/types/livePhoto';

const LIVE_DURATION_SECONDS = 2;

interface CaptureSequenceParams {
  camera: CameraView;
  strategy: CaptureStrategy;
  durationSeconds?: number;
  switchMode: (mode: CameraMode) => Promise<void>;
  onStatus: (msg: string | null) => void;
  onPhase: (phase: 'processing' | 'recording') => void;
}

export async function runLivePhotoCaptureSequence({
  camera,
  strategy,
  durationSeconds = LIVE_DURATION_SECONDS,
  switchMode,
  onStatus,
  onPhase,
}: CaptureSequenceParams): Promise<LivePhotoRecord | null> {
  const startedAt = Date.now();
  let tempPhotoUri: string | null = null;

  if (strategy === 'hybrid') {
    onPhase('processing');
    onStatus('Memotret foto tajam...');
    const photo = await camera.takePictureAsync({ quality: 1 });
    if (!photo?.uri) return null;
    tempPhotoUri = photo.uri;
    onStatus('Menyiapkan klip gerak...');
    await switchMode('video');
  }

  onPhase('recording');
  onStatus('Merekam klip Live...');
  const recorded = await camera.recordAsync({ maxDuration: durationSeconds });

  if (strategy === 'hybrid') await switchMode('picture');
  if (!recorded?.uri) return null;

  onPhase('processing');
  onStatus('Mengemas Motion Photo...');
  const elapsedMs = Math.max(500, Date.now() - startedAt);
  return tempPhotoUri
    ? saveHybridLivePhotoCapture(tempPhotoUri, recorded.uri, elapsedMs)
    : saveLivePhotoCapture(recorded.uri, elapsedMs);
}

