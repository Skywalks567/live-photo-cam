import { File } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

import { insertLivePhotoRecord, listLivePhotos } from '@/services/livePhotoDb';
import { getLivePhotoDirectory } from '@/services/livePhotoFiles';
import { extractMotionPhotoVideo } from '@/services/motionPhotoParser';

export interface ScanGalleryResult {
  imported: number;
  scanned: number;
}

/**
 * Scans recent photos in the device's media library for Motion Photos
 * (JPEG + XMP + appended MP4) and imports any new ones into SQLite.
 */
export async function scanDeviceMotionPhotos(limit = 60): Promise<ScanGalleryResult> {
  const permission = await MediaLibrary.getPermissionsAsync();
  if (!permission.granted) return { imported: 0, scanned: 0 };

  const existingIds = new Set(
    listLivePhotos()
      .map((item) => item.mediaLibraryAssetId)
      .filter((id): id is string => Boolean(id))
  );

  const assets = await new MediaLibrary.Query()
    .eq(MediaLibrary.AssetField.MEDIA_TYPE, MediaLibrary.MediaType.IMAGE)
    .orderBy({ key: MediaLibrary.AssetField.MODIFICATION_TIME, ascending: false })
    .limit(limit)
    .exe();

  let imported = 0;
  let scanned = 0;
  const storageDir = getLivePhotoDirectory();

  for (const asset of assets) {
    if (existingIds.has(asset.id)) continue;

    const filename = (await asset.getFilename()).toLowerCase();
    if (!filename.endsWith('.jpg') && !filename.endsWith('.jpeg')) continue;
    scanned++;

    const uri = await asset.getUri();
    const safeId = asset.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const outputVideo = new File(storageDir, `SCAN_${safeId}.mp4`);

    const ok = await extractMotionPhotoVideo(uri, outputVideo);
    if (!ok) {
      if (outputVideo.exists) outputVideo.delete();
      continue;
    }

    const createdAt = (await asset.getModificationTime()) ?? Date.now();
    insertLivePhotoRecord({
      motionPhotoUri: uri,
      videoUri: outputVideo.uri,
      mediaLibraryAssetId: asset.id,
      durationMs: 2000,
      createdAt: createdAt > 1e12 ? createdAt : createdAt * 1000,
    });
    imported++;
  }

  return { imported, scanned };
}

