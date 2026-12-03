import { Directory, File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as SQLite from 'expo-sqlite';

import { createMotionPhotoFromVideoAsync } from '../../modules/motion-photo';

export interface LivePhotoRecord {
  id: number;
  motionPhotoUri: string;
  videoUri: string;
  mediaLibraryAssetId: string | null;
  durationMs: number;
  createdAt: number;
}

const db = SQLite.openDatabaseSync('live_photo_cam.db');

db.execSync(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS live_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    motion_photo_uri TEXT NOT NULL,
    video_uri TEXT NOT NULL,
    media_library_asset_id TEXT,
    duration_ms INTEGER NOT NULL DEFAULT 2000,
    created_at INTEGER NOT NULL
  );
`);

function getLivePhotoDirectory(): Directory {
  const dir = new Directory(Paths.document, 'live-photos');
  if (!dir.exists) {
    dir.create({ intermediates: true });
  }
  return dir;
}

/**
 * Packages a recorded video clip into a Google Motion Photo `.jpg`, saves it to
 * the device gallery for WhatsApp sharing, and records it in the local SQLite gallery.
 */
export async function saveLivePhotoCapture(
  tempVideoUri: string,
  durationMs = 2000
): Promise<LivePhotoRecord> {
  const timestamp = Date.now();
  const baseName = `LIVE_${timestamp}`;
  const storageDir = getLivePhotoDirectory();

  const sourceVideo = new File(tempVideoUri);
  const storedVideo = new File(storageDir, `${baseName}.mp4`);
  sourceVideo.copy(storedVideo);

  const outputPhoto = new File(storageDir, `${baseName}.jpg`);
  const presentationTimestampUs = Math.round((durationMs * 1000) / 2);

  await createMotionPhotoFromVideoAsync(storedVideo.uri, outputPhoto.uri, {
    presentationTimestampUs,
  });

  let mediaLibraryAssetId: string | null = null;
  const permission = await MediaLibrary.getPermissionsAsync();
  if (permission.granted) {
    const asset = await MediaLibrary.createAssetAsync(outputPhoto.uri);
    mediaLibraryAssetId = asset.id;
  }

  const result = db.runSync(
    `INSERT INTO live_photos (motion_photo_uri, video_uri, media_library_asset_id, duration_ms, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    outputPhoto.uri,
    storedVideo.uri,
    mediaLibraryAssetId,
    durationMs,
    timestamp
  );

  return {
    id: Number(result.lastInsertRowId),
    motionPhotoUri: outputPhoto.uri,
    videoUri: storedVideo.uri,
    mediaLibraryAssetId,
    durationMs,
    createdAt: timestamp,
  };
}

/** Returns all captured Live Photos ordered newest first. */
export function listLivePhotos(): LivePhotoRecord[] {
  const rows = db.getAllSync<{
    id: number;
    motion_photo_uri: string;
    video_uri: string;
    media_library_asset_id: string | null;
    duration_ms: number;
    created_at: number;
  }>('SELECT * FROM live_photos ORDER BY created_at DESC');

  return rows.map((row) => ({
    id: row.id,
    motionPhotoUri: row.motion_photo_uri,
    videoUri: row.video_uri,
    mediaLibraryAssetId: row.media_library_asset_id,
    durationMs: row.duration_ms,
    createdAt: row.created_at,
  }));
}

/** Deletes a Live Photo record and its local files (keeps system gallery copy if any). */
export function deleteLivePhoto(id: number): void {
  const row = db.getFirstSync<{ motion_photo_uri: string; video_uri: string }>(
    'SELECT motion_photo_uri, video_uri FROM live_photos WHERE id = ?',
    id
  );

  if (row) {
    try {
      const photoFile = new File(row.motion_photo_uri);
      if (photoFile.exists) photoFile.delete();
    } catch {
      // Ignore cleanup errors for missing files
    }
    try {
      const videoFile = new File(row.video_uri);
      if (videoFile.exists) videoFile.delete();
    } catch {
      // Ignore cleanup errors for missing files
    }
  }

  db.runSync('DELETE FROM live_photos WHERE id = ?', id);
}

