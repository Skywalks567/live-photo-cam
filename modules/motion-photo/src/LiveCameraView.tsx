import { requireNativeViewManager } from 'expo-modules-core';
import type { ViewProps } from 'react-native';

export interface LiveCameraViewProps extends ViewProps {
  facing?: 'back' | 'front';
  torch?: boolean;
  zoom?: number;
  targetFps?: 30 | 60;
  onCameraReady?: () => void;
}

export const LiveCameraView =
  requireNativeViewManager<LiveCameraViewProps>('MotionPhoto');

