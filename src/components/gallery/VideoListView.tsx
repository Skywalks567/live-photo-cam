import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';

import { videoPickerStyles as styles } from '@/components/gallery/videoCoverPickerModal.styles';
import type { DeviceVideoItem } from '@/services/videoImporter';

interface VideoListViewProps {
  videos: DeviceVideoItem[];
  loading: boolean;
  onSelect: (item: DeviceVideoItem) => void;
}

export function VideoListView({ videos, loading, onSelect }: VideoListViewProps) {
  return (
    <>
      <Text style={styles.hint}>
        Pilih video pendek (1.5–4 detik) dari kamera bawaan untuk dijadikan Live Photo.
      </Text>
      {loading ? (
        <View style={styles.centered}><ActivityIndicator color="#bfdbfe" /></View>
      ) : videos.length === 0 ? (
        <View style={styles.centered}><Text style={styles.emptyText}>Tidak ada video di galeri HP.</Text></View>
      ) : (
        <FlatList
          data={videos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable style={styles.videoRow} onPress={() => onSelect(item)}>
              <Text style={styles.videoName} numberOfLines={1}>{item.filename}</Text>
              <Text style={styles.videoDuration}>{item.durationSec.toFixed(1)}d</Text>
            </Pressable>
          )}
        />
      )}
    </>
  );
}

