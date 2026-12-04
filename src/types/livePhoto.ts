export interface LivePhotoRecord {
  id: number;
  motionPhotoUri: string;
  videoUri: string;
  mediaLibraryAssetId: string | null;
  durationMs: number;
  createdAt: number;
  isFavorite: boolean;
}

export type GalleryFilter = 'all' | '3s' | '2s' | '1.5s' | 'favorites';

export type LiveDurationOption = 1.5 | 2 | 3;

export type TargetFpsOption = 30 | 60;

export type ZoomPreset = {
  label: string;
  value: number;
};
