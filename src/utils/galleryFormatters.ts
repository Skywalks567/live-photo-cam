import { File } from 'expo-file-system';

import type { LivePhotoRecord } from '@/types/livePhoto';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDurationLabel(durationMs: number): string {
  return `${(Math.max(500, durationMs) / 1000).toFixed(1)}s`;
}

export function formatTimeShort(timestampMs: number): string {
  const d = new Date(timestampMs);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatCardDate(timestampMs: number): string {
  const now = new Date();
  const target = new Date(timestampMs);
  const sameDay =
    now.getFullYear() === target.getFullYear() &&
    now.getMonth() === target.getMonth() &&
    now.getDate() === target.getDate();

  if (sameDay) return formatTimeShort(timestampMs);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    yesterday.getFullYear() === target.getFullYear() &&
    yesterday.getMonth() === target.getMonth() &&
    yesterday.getDate() === target.getDate();

  if (isYesterday) return 'Yesterday';
  return `${target.getDate()} ${MONTHS[target.getMonth()]}`;
}

export function computeTotalSizeLabel(items: LivePhotoRecord[]): string {
  let totalBytes = 0;
  for (const item of items) {
    try {
      const f = new File(item.motionPhotoUri);
      totalBytes += f.size ?? 0;
    } catch {
      // Ignore inaccessible files
    }
  }
  const mb = totalBytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

