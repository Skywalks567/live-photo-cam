import { File } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

import {
  insertLivePhotoRecord,
  listLivePhotos,
  removeLivePhotoRecord,
} from '@/services/livePhotoDb';
import {
  deleteLocalFiles,
  getLivePhotoDirectory,
  stageVideoFile,
} from '@/services/livePhotoFiles';
import type { LivePhotoRecord } from '@/types/livePhoto';

import {
  createMotionPhotoAsync,
  createMotionPhotoFromVideoAsync,
  trashMediaAssetsAsync,
} from '../../modules/motion-photo';

export { listLivePhotos };

export interface SaveReviewedParams {
  coverMode: 'photo' | 'frame';
  photoUri: string;
  videoUri: string;
  coverTimeMs: number;
  durationMs: number;
}

export async function saveReviewedLivePhoto(
  params: SaveReviewedParams
): Promise<LivePhotoRecord> {
  const timestamp = Date.now();
  const baseName = `LIVE_${timestamp}`;
  const storedVideo = stageVideoFile(params.videoUri, baseName);
  const outputPhoto = new File(getLivePhotoDirectory(), `${baseName}.jpg`);

  if (params.coverMode === 'photo') {
    await createMotionPhotoAsync(params.photoUri, storedVideo.uri, outputPhoto.uri, {
      presentationTimestampUs: 0,
      matchVideoAspectRatio: true,
    });
  } else {
    await createMotionPhotoFromVideoAsync(storedVideo.uri, outputPhoto.uri, {
      presentationTimestampUs: Math.max(0, Math.round(params.coverTimeMs * 1000)),
    });
  }

  let mediaLibraryAssetId: string | null = null;
  const permission = await MediaLibrary.getPermissionsAsync();
  if (permission.granted) {
    const asset = await MediaLibrary.Asset.create(outputPhoto.uri);
    mediaLibraryAssetId = asset.id;
  }

  return insertLivePhotoRecord({
    motionPhotoUri: outputPhoto.uri,
    videoUri: storedVideo.uri,
    mediaLibraryAssetId,
    durationMs: Math.max(500, Math.round(params.durationMs)),
    createdAt: timestamp,
  });
}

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
