import { File } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

import {
  insertLivePhotoRecord,
  listLivePhotos,
  removeLivePhotoRecord,
} from '@/services/livePhotoDb';
import { deleteLocalFiles, getLivePhotoDirectory } from '@/services/livePhotoFiles';
import type { LivePhotoRecord } from '@/types/livePhoto';

import {
  captureLivePhotoAsync,
  trashMediaAssetsAsync,
} from '../../modules/motion-photo';

export { listLivePhotos };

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

/** Captures a simultaneous CameraX Live Photo and saves it to gallery & SQLite. */
export async function captureNativeLivePhoto(
  durationMs = 2000
): Promise<LivePhotoRecord> {
  const timestamp = Date.now();
  const baseName = `LIVE_${timestamp}`;
  const dir = getLivePhotoDirectory();
  const outputPhoto = new File(dir, `${baseName}.jpg`);
  const outputVideo = new File(dir, `${baseName}.mp4`);

  await captureLivePhotoAsync(durationMs, outputPhoto.uri, outputVideo.uri);
  return saveToGalleryAndDb(outputPhoto.uri, outputVideo.uri, durationMs, timestamp);
}

/** Moves device gallery assets to Android Trash and deletes local app copies. */
export async function deleteLivePhoto(id: number): Promise<void> {
  await deleteLivePhotos([id]);
}

export async function deleteLivePhotos(ids: number[]): Promise<void> {
  if (ids.length === 0) return;

  const assetIds: string[] = [];
  const localUris: string[] = [];

  for (const id of ids) {
    const removed = removeLivePhotoRecord(id);
    if (!removed) continue;
    if (removed.mediaLibraryAssetId) assetIds.push(removed.mediaLibraryAssetId);
    localUris.push(removed.motionPhotoUri, removed.videoUri);
  }

  if (assetIds.length > 0) {
    try {
      await trashMediaAssetsAsync(assetIds);
    } catch {
      // Ignore if asset was already removed or user canceled trash prompt
    }
  }

  deleteLocalFiles(localUris);
}
