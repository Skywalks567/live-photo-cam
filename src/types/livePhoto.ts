export interface LivePhotoRecord {
  id: number;
  motionPhotoUri: string;
  videoUri: string;
  mediaLibraryAssetId: string | null;
  durationMs: number;
  createdAt: number;
}

export type CaptureStrategy = 'hybrid' | 'video';

