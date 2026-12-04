import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { videoPickerStyles as styles } from '@/components/gallery/videoCoverPickerModal.styles';
import { VideoListView } from '@/components/gallery/VideoListView';
import { convertVideoToLivePhoto, type DeviceVideoItem, listDeviceVideos } from '@/services/videoImporter';

interface VideoCoverPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onImported: () => void;
}

export function VideoCoverPickerModal({ visible, onClose, onImported }: VideoCoverPickerModalProps) {
  const [videos, setVideos] = useState<DeviceVideoItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [selected, setSelected] = useState<DeviceVideoItem | null>(null);
  const [coverSec, setCoverSec] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [saving, setSaving] = useState(false);

  const player = useVideoPlayer(visible && selected ? selected.uri : null, (p) => { p.loop = true; });

  const stopPlayer = () => {
    player.pause();
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!visible) {
      player.pause();
      setIsPlaying(false);
      setSelected(null);
      return;
    }
    setSelected(null);
    setLoadingList(true);
    listDeviceVideos(30).then(setVideos).finally(() => setLoadingList(false));
  }, [visible, player]);

  const handleClose = () => {
    stopPlayer();
    setSelected(null);
    onClose();
  };

  const seekTo = (nextSec: number) => {
    if (!selected) return;
    const clamped = Math.max(0, Math.min(selected.durationSec, Number(nextSec.toFixed(1))));
    setCoverSec(clamped);
    stopPlayer();
    player.currentTime = clamped;
  };

  const handleSave = async () => {
    if (!selected || saving) return;
    stopPlayer();
    setSaving(true);
    try {
      await convertVideoToLivePhoto(selected.uri, coverSec * 1000, selected.durationSec * 1000);
      setSelected(null);
      onImported();
      onClose();
      Alert.alert('Success', 'Video converted to a Live Photo and saved to your gallery.');
    } catch (e) {
      Alert.alert('Conversion Failed', e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const progressPct = selected && selected.durationSec > 0
    ? Math.min(100, (coverSec / selected.durationSec) * 100) : 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => (selected ? (stopPlayer(), setSelected(null)) : handleClose())}>
            <Text style={styles.cancelText}>{selected ? '← Back' : 'Close'}</Text>
          </Pressable>
          <Text style={styles.title}>{selected ? 'Pick Cover Frame' : 'Import Video'}</Text>
          {selected ? (
            <Pressable style={[styles.saveBtn, saving && styles.saveBtnDisabled]} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator size="small" color="#0f172a" /> : <Text style={styles.saveText}>Save</Text>}
            </Pressable>
          ) : <View style={{ width: 48 }} />}
        </View>
        {!selected ? (
          <VideoListView videos={videos} loading={loadingList} onSelect={(item) => { setSelected(item); setCoverSec(Math.min(0.5, item.durationSec / 2)); }} />
        ) : (
          <>
            <View style={styles.stage}><VideoView player={player} style={styles.video} contentFit="contain" nativeControls={false} /></View>
            <View style={styles.controls}>
              <Text style={styles.timeLabel}>Cover: {coverSec.toFixed(1)}s / {selected.durationSec.toFixed(1)}s</Text>
              <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progressPct}%` }]} /></View>
              <View style={styles.stepRow}>
                {[-0.5, -0.1].map((d) => (
                  <Pressable key={d} style={styles.stepBtn} onPress={() => seekTo(coverSec + d)}><Text style={styles.stepText}>{d}s</Text></Pressable>
                ))}
                <Pressable style={styles.playBtn} onPress={() => { if (isPlaying) player.pause(); else player.play(); setIsPlaying(!isPlaying); }}>
                  <Text style={styles.playText}>{isPlaying ? 'Pause' : 'Play'}</Text>
                </Pressable>
                {[0.1, 0.5].map((d) => (
                  <Pressable key={d} style={styles.stepBtn} onPress={() => seekTo(coverSec + d)}><Text style={styles.stepText}>+{d}s</Text></Pressable>
                ))}
              </View>
            </View>
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}
