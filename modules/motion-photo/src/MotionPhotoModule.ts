import { requireNativeModule } from 'expo-modules-core';

export interface CreateMotionPhotoOptions {
  /**
   * Microseconds into the video where the primary photo frame is represented.
   * Defaults to 500000 (0.5s).
   */
  presentationTimestampUs?: number;
  /**
   * When true, center-crops the photo to match the video's display aspect ratio
   * before embedding XMP metadata and appending the video.
   */
  matchVideoAspectRatio?: boolean;
}

export interface CreateMotionPhotoResult {
  uri: string;
  totalBytes: number;
  videoBytes: number;
}

interface MotionPhotoNativeModule {
  createMotionPhotoAsync(
    photoUri: string,
    videoUri: string,
    outputUri: string,
    options?: CreateMotionPhotoOptions
  ): Promise<CreateMotionPhotoResult>;
  createMotionPhotoFromVideoAsync(
    videoUri: string,
    outputUri: string,
    options?: CreateMotionPhotoOptions
  ): Promise<CreateMotionPhotoResult>;
}

const MotionPhotoNative = requireNativeModule<MotionPhotoNativeModule>('MotionPhoto');

/**
 * Packages a JPEG photo and an MP4 video into a Google Motion Photo v1.0 `.jpg` file
 * with embedded XMP (`GCamera:MotionPhoto` + `Container:Directory`) metadata.
 */
export async function createMotionPhotoAsync(
  photoUri: string,
  videoUri: string,
  outputUri: string,
  options?: CreateMotionPhotoOptions
): Promise<CreateMotionPhotoResult> {
  return MotionPhotoNative.createMotionPhotoAsync(photoUri, videoUri, outputUri, options);
}

/**
 * Extracts the primary JPEG frame from a recorded MP4 video and packages both into
 * a Google Motion Photo v1.0 `.jpg` file with matching framing and aspect ratio.
 */
export async function createMotionPhotoFromVideoAsync(
  videoUri: string,
  outputUri: string,
  options?: CreateMotionPhotoOptions
): Promise<CreateMotionPhotoResult> {
  return MotionPhotoNative.createMotionPhotoFromVideoAsync(videoUri, outputUri, options);
}

