import { File, FileMode } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

import { insertLivePhotoRecord } from '@/services/livePhotoDb';
import { getLivePhotoDirectory } from '@/services/livePhotoFiles';
import type { LivePhotoRecord } from '@/types/livePhoto';

import { createMotionPhotoFromVideoAsync } from '../../modules/motion-photo';

const CHUNK_SIZE = 262_144;

export interface DeviceVideoItem {
  id: string;
  uri: string;
  filename: string;
  durationSec: number;
}

async function copyFileInChunks(sourceFile: File, destFile: File): Promise<void> {
  destFile.create({ intermediates: true, overwrite: true });
  const srcHandle = sourceFile.open(FileMode.ReadOnly);
  const dstHandle = destFile.open(FileMode.Truncate);

  try {
    while (true) {
      const chunk = await srcHandle.readBytes(CHUNK_SIZE);
      if (chunk.length === 0) break;
      await dstHandle.writeBytes(chunk);
    }
  } finally {
    srcHandle.close();
    dstHandle.close();
  }
}

export async function listDeviceVideos(limit = 30): Promise<DeviceVideoItem[]> {
  const permission = await MediaLibrary.getPermissionsAsync();
  if (!permission.granted) return [];

  const assets = await new MediaLibrary.Query()
    .eq(MediaLibrary.AssetField.MEDIA_TYPE, MediaLibrary.MediaType.VIDEO)
    .orderBy({ key: MediaLibrary.AssetField.MODIFICATION_TIME, ascending: false })
    .limit(limit)
    .exe();

  const items: DeviceVideoItem[] = [];
  for (const asset of assets) {
    const [uri, filename, duration] = await Promise.all([
      asset.getUri(),
      asset.getFilename(),
      asset.getDuration(),
    ]);
    items.push({ id: asset.id, uri, filename, durationSec: duration ?? 2 });
  }
  return items;
}

export async function convertVideoToLivePhoto(
  sourceVideoUri: string,
  coverTimeMs: number,
  durationMs: number
): Promise<LivePhotoRecord> {
  const timestamp = Date.now();
  const baseName = `LIVE_${timestamp}`;
  const dir = getLivePhotoDirectory();
  const storedVideo = new File(dir, `${baseName}.mp4`);
  const sourceFile = new File(sourceVideoUri);
  await copyFileInChunks(sourceFile, storedVideo);

  const outputPhoto = new File(dir, `${baseName}.jpg`);
  await createMotionPhotoFromVideoAsync(storedVideo.uri, outputPhoto.uri, {
    presentationTimestampUs: Math.max(0, Math.round(coverTimeMs * 1000)),
  });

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
    durationMs: Math.max(500, Math.round(durationMs)),
    createdAt: timestamp,
  });
}
