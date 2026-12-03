import { Directory, File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

import {
  insertLivePhotoRecord,
  listLivePhotos,
  removeLivePhotoRecord,
} from '@/services/livePhotoDb';
import type { LivePhotoRecord } from '@/types/livePhoto';

import {
  createMotionPhotoAsync,
  createMotionPhotoFromVideoAsync,
} from '../../modules/motion-photo';

export { listLivePhotos };

function getLivePhotoDirectory(): Directory {
  const dir = new Directory(Paths.document, 'live-photos');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function stageVideoFile(tempVideoUri: string, baseName: string): File {
  const sourceVideo = new File(tempVideoUri);
  if (!sourceVideo.exists || sourceVideo.size === 0) {
    throw new Error(`Video rekaman kosong (${tempVideoUri}).`);
  }
  const storedVideo = new File(getLivePhotoDirectory(), `${baseName}.mp4`);
  sourceVideo.copy(storedVideo);
  return storedVideo.exists && (storedVideo.size ?? 0) > 0 ? storedVideo : sourceVideo;
}

async function saveToGalleryAndDb(
  outputPhotoUri: string,
  storedVideoUri: string,
  durationMs: number,
  createdAt: number
): Promise<LivePhotoRecord> {
  let mediaLibraryAssetId: string | null = null;
  const permission = await MediaLibrary.getPermissionsAsync();
  if (permission.granted) {
    const asset = await MediaLibrary.Asset.create(outputPhotoUri);
    mediaLibraryAssetId = asset.id;
  }

  return insertLivePhotoRecord({
    motionPhotoUri: outputPhotoUri,
    videoUri: storedVideoUri,
    mediaLibraryAssetId,
    durationMs,
    createdAt,
  });
}

/**
 * Packages a recorded MP4 clip into a Google Motion Photo `.jpg` by extracting
 * its middle frame, then saves it to the device gallery and SQLite.
 */
export async function saveLivePhotoCapture(
  tempVideoUri: string,
  durationMs = 2000
): Promise<LivePhotoRecord> {
  const timestamp = Date.now();
  const baseName = `LIVE_${timestamp}`;
  const storedVideo = stageVideoFile(tempVideoUri, baseName);
  const outputPhoto = new File(getLivePhotoDirectory(), `${baseName}.jpg`);

  await createMotionPhotoFromVideoAsync(storedVideo.uri, outputPhoto.uri, {
    presentationTimestampUs: Math.round((durationMs * 1000) / 2),
  });

  return saveToGalleryAndDb(outputPhoto.uri, storedVideo.uri, durationMs, timestamp);
}

/**
 * Packages a high-res JPEG photo and a recorded MP4 clip into a Google Motion
 * Photo `.jpg` (auto-cropped to match the video aspect ratio).
 */
export async function saveHybridLivePhotoCapture(
  tempPhotoUri: string,
  tempVideoUri: string,
  durationMs = 2000
): Promise<LivePhotoRecord> {
  const sourcePhoto = new File(tempPhotoUri);
  if (!sourcePhoto.exists || sourcePhoto.size === 0) {
    throw new Error(`Foto hasil tangkapan kosong (${tempPhotoUri}).`);
  }

  const timestamp = Date.now();
  const baseName = `LIVE_${timestamp}`;
  const storedVideo = stageVideoFile(tempVideoUri, baseName);
  const outputPhoto = new File(getLivePhotoDirectory(), `${baseName}.jpg`);

  await createMotionPhotoAsync(sourcePhoto.uri, storedVideo.uri, outputPhoto.uri, {
    presentationTimestampUs: 0,
    matchVideoAspectRatio: true,
  });

  return saveToGalleryAndDb(outputPhoto.uri, storedVideo.uri, durationMs, timestamp);
}

/** Deletes a Live Photo record and its local files (keeps system gallery copy). */
export function deleteLivePhoto(id: number): void {
  const removed = removeLivePhotoRecord(id);
  if (!removed) return;

  for (const uri of [removed.motionPhotoUri, removed.videoUri]) {
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      // Ignore cleanup errors for missing files
    }
  }
}
