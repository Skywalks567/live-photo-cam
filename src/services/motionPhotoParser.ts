import { File, FileMode } from 'expo-file-system';

const HEADER_READ_BYTES = 262_144;
const CHUNK_SIZE = 262_144;

function bytesToAscii(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

export function parseMotionPhotoVideoLength(headerText: string): number | null {
  const patterns = [
    /Item:Mime="video\/mp4"[^>]*?Item:Length="(\d+)"/i,
    /Item:Length="(\d+)"[^>]*?Item:Mime="video\/mp4"/i,
    /Item:Semantic="MotionPhoto"[^>]*?Item:Length="(\d+)"/i,
    /Item:Length="(\d+)"[^>]*?Item:Semantic="MotionPhoto"/i,
    /MicroVideoOffset="(\d+)"/i,
  ];

  for (const pattern of patterns) {
    const match = headerText.match(pattern);
    if (match?.[1]) {
      const len = Number(match[1]);
      if (Number.isFinite(len) && len > 0) return len;
    }
  }
  return null;
}

async function extractFromBuffer(
  bytes: Uint8Array,
  outputVideoFile: File
): Promise<boolean> {
  const headerLen = Math.min(HEADER_READ_BYTES, bytes.length);
  const videoLength = parseMotionPhotoVideoLength(
    bytesToAscii(bytes.subarray(0, headerLen))
  );
  if (!videoLength || videoLength < 1024 || videoLength >= bytes.length) {
    return false;
  }

  const tail = bytes.subarray(bytes.length - videoLength);
  outputVideoFile.create({ intermediates: true, overwrite: true });
  outputVideoFile.write(tail);
  return true;
}

/**
 * Inspects a `.jpg` file for Motion Photo XMP metadata and extracts its appended
 * `.mp4` video tail into `outputVideoFile`. Returns `true` if extracted.
 */
export async function extractMotionPhotoVideo(
  photoUri: string,
  outputVideoFile: File
): Promise<boolean> {
  const sourceFile = new File(photoUri);

  try {
    const srcHandle = sourceFile.open(FileMode.ReadOnly);
    try {
      const totalSize = srcHandle.size ?? 0;
      if (totalSize > 1024) {
        const headerBytes = await srcHandle.readBytes(
          Math.min(HEADER_READ_BYTES, totalSize)
        );
        const videoLength = parseMotionPhotoVideoLength(bytesToAscii(headerBytes));
        if (!videoLength || videoLength < 1024 || videoLength >= totalSize) {
          return false;
        }

        outputVideoFile.create({ intermediates: true, overwrite: true });
        const outHandle = outputVideoFile.open(FileMode.Truncate);
        try {
          srcHandle.offset = totalSize - videoLength;
          let remaining = videoLength;
          while (remaining > 0) {
            const chunk = await srcHandle.readBytes(Math.min(CHUNK_SIZE, remaining));
            if (chunk.length === 0) break;
            await outHandle.writeBytes(chunk);
            remaining -= chunk.length;
          }
          return remaining === 0;
        } finally {
          outHandle.close();
        }
      }
    } finally {
      srcHandle.close();
    }
  } catch {
    // Fallback to arrayBuffer() for Android content:// URIs without reported size
  }

  try {
    const buffer = await sourceFile.arrayBuffer();
    return await extractFromBuffer(new Uint8Array(buffer), outputVideoFile);
  } catch {
    return false;
  }
}
