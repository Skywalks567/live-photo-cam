import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { captureReviewStyles as styles } from '@/components/camera/captureReviewModal.styles';

export interface PendingCapture {
  photoUri: string;
  videoUri: string;
  durationSec: number;
}

interface CaptureReviewModalProps {
  capture: PendingCapture | null;
  saving: boolean;
  onDiscard: () => void;
  onSave: (coverMode: 'photo' | 'frame', coverTimeMs: number) => void;
}

export function CaptureReviewModal({
  capture,
  saving,
  onDiscard,
  onSave,
}: CaptureReviewModalProps) {
  const [coverMode, setCoverMode] = useState<'photo' | 'frame'>('photo');
  const [coverSec, setCoverSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const player = useVideoPlayer(capture?.videoUri ?? null, (p) => { p.loop = true; });

  useEffect(() => { setCoverMode('photo'); setCoverSec(0); setIsPlaying(false); }, [capture]);

  const seekTo = (nextSec: number) => {
    if (!capture) return;
    const clamped = Math.max(0, Math.min(capture.durationSec, Number(nextSec.toFixed(1))));
    setCoverSec(clamped); player.pause(); setIsPlaying(false); player.currentTime = clamped;
  };

  const togglePlay = () => {
    if (isPlaying) player.pause();
    else player.play();
    setIsPlaying(!isPlaying);
  };

  return (
    <Modal visible={Boolean(capture)} animationType="slide" onRequestClose={onDiscard}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={onDiscard} disabled={saving}><Text style={styles.cancelText}>Ulangi</Text></Pressable>
          <Text style={styles.title}>Review Live Photo</Text>
          <Pressable
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={() => onSave(coverMode, coverSec * 1000)}
            disabled={saving}>
            {saving ? <ActivityIndicator size="small" color="#0f172a" /> : <Text style={styles.saveText}>Simpan</Text>}
          </Pressable>
        </View>

        <View style={styles.stage}>
          {capture ? (
            coverMode === 'photo'
              ? <Image source={{ uri: capture.photoUri }} style={styles.media} contentFit="contain" />
              : <VideoView player={player} style={styles.media} contentFit="contain" nativeControls={false} />
          ) : null}
        </View>

        <View style={styles.controls}>
          <View style={styles.modeSwitch}>
            {(['photo', 'frame'] as const).map((m) => (
              <Pressable
                key={m}
                style={[styles.modeBtn, coverMode === m && styles.modeBtnActive]}
                onPress={() => (m === 'photo' ? (player.pause(), setIsPlaying(false), setCoverMode('photo')) : (setCoverMode('frame'), seekTo(coverSec)))}>
                <Text style={[styles.modeText, coverMode === m && styles.modeTextActive]}>
                  {m === 'photo' ? 'Foto Asli (Tajam)' : 'Pilih Frame Video'}
                </Text>
              </Pressable>
            ))}
          </View>

          {coverMode === 'photo' ? (
            <Text style={styles.photoHint}>
              Memakai foto resolusi penuh. Jika momennya kurang pas, pindah ke &ldquo;Pilih Frame Video&rdquo;.
            </Text>
          ) : (
            <>
              <Text style={styles.timeLabel}>
                Cover Frame: {coverSec.toFixed(1)}d / {(capture?.durationSec ?? 2).toFixed(1)}d
              </Text>
              <View style={styles.stepRow}>
                {[-0.5, -0.1].map((d) => (
                  <Pressable key={d} style={styles.stepBtn} onPress={() => seekTo(coverSec + d)}>
                    <Text style={styles.stepText}>{d}d</Text>
                  </Pressable>
                ))}
                <Pressable style={styles.playBtn} onPress={togglePlay}>
                  <Text style={styles.playText}>{isPlaying ? 'Pause' : 'Play'}</Text>
                </Pressable>
                {[0.1, 0.5].map((d) => (
                  <Pressable key={d} style={styles.stepBtn} onPress={() => seekTo(coverSec + d)}>
                    <Text style={styles.stepText}>+{d}d</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}
