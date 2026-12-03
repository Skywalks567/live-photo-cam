import { requireNativeModule } from 'expo-modules-core';

export interface CreateMotionPhotoOptions {
  presentationTimestampUs?: number;
  matchVideoAspectRatio?: boolean;
}

export interface CreateMotionPhotoResult {
  uri: string;
  videoUri?: string;
  totalBytes: number;
  videoBytes: number;
}

interface MotionPhotoNativeModule {
  captureLivePhotoAsync(
    durationMs: number,
    outputPhotoUri: string,
    outputVideoUri: string
  ): Promise<CreateMotionPhotoResult>;
  trashMediaAssetsAsync(assetUris: string[]): Promise<boolean>;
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

export function captureLivePhotoAsync(
  durationMs: number,
  outputPhotoUri: string,
  outputVideoUri: string
): Promise<CreateMotionPhotoResult> {
  return MotionPhotoNative.captureLivePhotoAsync(durationMs, outputPhotoUri, outputVideoUri);
}

export function trashMediaAssetsAsync(assetUris: string[]): Promise<boolean> {
  return MotionPhotoNative.trashMediaAssetsAsync(assetUris);
}

export function createMotionPhotoAsync(
  photoUri: string,
  videoUri: string,
  outputUri: string,
  options?: CreateMotionPhotoOptions
): Promise<CreateMotionPhotoResult> {
  return MotionPhotoNative.createMotionPhotoAsync(photoUri, videoUri, outputUri, options);
}

export function createMotionPhotoFromVideoAsync(
  videoUri: string,
  outputUri: string,
  options?: CreateMotionPhotoOptions
): Promise<CreateMotionPhotoResult> {
  return MotionPhotoNative.createMotionPhotoFromVideoAsync(videoUri, outputUri, options);
}
