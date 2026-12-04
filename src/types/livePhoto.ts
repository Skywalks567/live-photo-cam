export interface LivePhotoRecord {
  id: number;
  motionPhotoUri: string;
  videoUri: string;
  mediaLibraryAssetId: string | null;
  durationMs: number;
  createdAt: number;
}

export type CaptureStrategy = 'hybrid' | 'video';

export type LiveDurationOption = 1.5 | 2 | 3;

export type TargetFpsOption = 30 | 60;

export type ZoomPreset = {
  label: string;
  value: number;
};
