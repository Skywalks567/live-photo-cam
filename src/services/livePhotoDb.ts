import * as SQLite from 'expo-sqlite';

import type { LivePhotoRecord } from '@/types/livePhoto';

interface LivePhotoRow {
  id: number;
  motion_photo_uri: string;
  video_uri: string;
  media_library_asset_id: string | null;
  duration_ms: number;
  created_at: number;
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

export function insertLivePhotoRecord(
  record: Omit<LivePhotoRecord, 'id'>
): LivePhotoRecord {
  const result = db.runSync(
    `INSERT INTO live_photos (motion_photo_uri, video_uri, media_library_asset_id, duration_ms, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    record.motionPhotoUri,
    record.videoUri,
    record.mediaLibraryAssetId,
    record.durationMs,
    record.createdAt
  );

  return {
    id: Number(result.lastInsertRowId),
    ...record,
  };
}

export function listLivePhotos(): LivePhotoRecord[] {
  const rows = db.getAllSync<LivePhotoRow>(
    'SELECT * FROM live_photos ORDER BY created_at DESC'
  );

  return rows.map((row) => ({
    id: row.id,
    motionPhotoUri: row.motion_photo_uri,
    videoUri: row.video_uri,
    mediaLibraryAssetId: row.media_library_asset_id,
    durationMs: row.duration_ms,
    createdAt: row.created_at,
  }));
}

export function removeLivePhotoRecord(
  id: number
): { motionPhotoUri: string; videoUri: string; mediaLibraryAssetId: string | null } | null {
  const row = db.getFirstSync<{
    motion_photo_uri: string;
    video_uri: string;
    media_library_asset_id: string | null;
  }>(
    'SELECT motion_photo_uri, video_uri, media_library_asset_id FROM live_photos WHERE id = ?',
    id
  );

  db.runSync('DELETE FROM live_photos WHERE id = ?', id);

  if (!row) return null;
  return {
    motionPhotoUri: row.motion_photo_uri,
    videoUri: row.video_uri,
    mediaLibraryAssetId: row.media_library_asset_id,
  };
}

