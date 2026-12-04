import * as SQLite from 'expo-sqlite';

import type { LivePhotoRecord } from '@/types/livePhoto';

interface LivePhotoRow {
  id: number;
  motion_photo_uri: string;
  video_uri: string;
  media_library_asset_id: string | null;
  duration_ms: number;
  created_at: number;
  is_favorite?: number;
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
    created_at INTEGER NOT NULL,
    is_favorite INTEGER NOT NULL DEFAULT 0
  );
`);

try {
  db.execSync('ALTER TABLE live_photos ADD COLUMN is_favorite INTEGER NOT NULL DEFAULT 0;');
} catch {
  // Column already exists
}

export function insertLivePhotoRecord(
  record: Omit<LivePhotoRecord, 'id' | 'isFavorite'> & { isFavorite?: boolean }
): LivePhotoRecord {
  const isFav = record.isFavorite ? 1 : 0;
  const result = db.runSync(
    `INSERT INTO live_photos (motion_photo_uri, video_uri, media_library_asset_id, duration_ms, created_at, is_favorite)
     VALUES (?, ?, ?, ?, ?, ?)`,
    record.motionPhotoUri,
    record.videoUri,
    record.mediaLibraryAssetId,
    record.durationMs,
    record.createdAt,
    isFav
  );

  return {
    id: Number(result.lastInsertRowId),
    motionPhotoUri: record.motionPhotoUri,
    videoUri: record.videoUri,
    mediaLibraryAssetId: record.mediaLibraryAssetId,
    durationMs: record.durationMs,
    createdAt: record.createdAt,
    isFavorite: Boolean(isFav),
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
    isFavorite: Boolean(row.is_favorite),
  }));
}

export function toggleLivePhotoFavorite(id: number): boolean {
  const row = db.getFirstSync<{ is_favorite: number }>(
    'SELECT is_favorite FROM live_photos WHERE id = ?',
    id
  );
  const next = row?.is_favorite ? 0 : 1;
  db.runSync('UPDATE live_photos SET is_favorite = ? WHERE id = ?', next, id);
  return Boolean(next);
}

export function removeLivePhotoRecord(
  id: number
): { motionPhotoUri: string; videoUri: string; mediaLibraryAssetId: string | null } | null {
  const row = db.getFirstSync<{
    motion_photo_uri: string;
    video_uri: string;
    media_library_asset_id: string | null;
  }>('SELECT motion_photo_uri, video_uri, media_library_asset_id FROM live_photos WHERE id = ?', id);

  db.runSync('DELETE FROM live_photos WHERE id = ?', id);
  if (!row) return null;
  return {
    motionPhotoUri: row.motion_photo_uri,
    videoUri: row.video_uri,
    mediaLibraryAssetId: row.media_library_asset_id,
  };
}
