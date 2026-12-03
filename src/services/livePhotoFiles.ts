import { Directory, File, Paths } from 'expo-file-system';

export function getLivePhotoDirectory(): Directory {
  const dir = new Directory(Paths.document, 'live-photos');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

export function stageVideoFile(tempVideoUri: string, baseName: string): File {
  const sourceVideo = new File(tempVideoUri);
  if (!sourceVideo.exists || sourceVideo.size === 0) {
    throw new Error(`Video rekaman kosong (${tempVideoUri}).`);
  }
  const storedVideo = new File(getLivePhotoDirectory(), `${baseName}.mp4`);
  sourceVideo.copy(storedVideo);
  return storedVideo.exists && (storedVideo.size ?? 0) > 0 ? storedVideo : sourceVideo;
}

export function deleteLocalFiles(uris: string[]): void {
  for (const uri of uris) {
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      // Ignore cleanup errors for missing files
    }
  }
}

