import { Pressable, Text, View } from 'react-native';

import { viewfinderStyles as styles } from '@/components/camera/viewfinderOverlay.styles';
import type { CaptureStrategy, ZoomPreset } from '@/types/livePhoto';

const ZOOM_PRESETS: ZoomPreset[] = [
  { label: '1x', value: 0 },
  { label: '2x', value: 0.15 },
  { label: '3x', value: 0.35 },
];

interface ViewfinderOverlayProps {
  showGrid: boolean;
  strategy: CaptureStrategy;
  zoom: number;
  disabled: boolean;
  onSelectZoom: (value: number) => void;
}

export function ViewfinderOverlay({
  showGrid,
  strategy,
  zoom,
  disabled,
  onSelectZoom,
}: ViewfinderOverlayProps) {
  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {showGrid ? (
        <>
          <View style={styles.gridLineV1} pointerEvents="none" />
          <View style={styles.gridLineV2} pointerEvents="none" />
          <View style={styles.gridLineH1} pointerEvents="none" />
          <View style={styles.gridLineH2} pointerEvents="none" />
        </>
      ) : null}

      <View style={styles.badge} pointerEvents="none">
        <Text style={styles.badgeText}>
          {strategy === 'hybrid' ? 'Tajam • 1080p' : '1-Take • 1080p'}
        </Text>
      </View>

      <View style={styles.reticle} pointerEvents="none">
        <View style={[styles.corner, styles.tl]} />
        <View style={[styles.corner, styles.tr]} />
        <View style={[styles.corner, styles.bl]} />
        <View style={[styles.corner, styles.br]} />
      </View>

      <View style={styles.zoomPill}>
        {ZOOM_PRESETS.map((preset) => {
          const active = Math.abs(zoom - preset.value) < 0.01;
          return (
            <Pressable
              key={preset.label}
              style={[styles.zoomBtn, active && styles.zoomBtnActive]}
              onPress={() => onSelectZoom(preset.value)}
              disabled={disabled}>
              <Text style={[styles.zoomText, active && styles.zoomTextActive]}>
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

