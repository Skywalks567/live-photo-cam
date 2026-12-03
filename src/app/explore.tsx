import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LivePhotoViewerModal } from '@/components/gallery/LivePhotoViewerModal';
import { deleteLivePhoto, listLivePhotos } from '@/services/livePhotoStorage';
import type { LivePhotoRecord } from '@/types/livePhoto';

const NUM_COLUMNS = 3;
const GRID_GAP = 2;
const ITEM_SIZE =
  (Dimensions.get('window').width - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

export default function GalleryScreen() {
  const [photos, setPhotos] = useState<LivePhotoRecord[]>([]);
  const [selected, setSelected] = useState<LivePhotoRecord | null>(null);

  const loadPhotos = useCallback(() => {
    setPhotos(listLivePhotos());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [loadPhotos])
  );

  const handleDelete = (id: number) => {
    deleteLivePhoto(id);
    setSelected(null);
    loadPhotos();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Kamera</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Galeri</Text>
        <Text style={styles.headerCount}>{photos.length} item</Text>
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Belum Ada Live Photo</Text>
          <Text style={styles.emptySubtitle}>
            Buka tab Kamera dan tekan tombol shutter untuk merekam Live Photo
            pertamamu.
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item) => String(item.id)}
          numColumns={NUM_COLUMNS}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => (
            <Pressable style={styles.gridItem} onPress={() => setSelected(item)}>
              <Image
                source={{ uri: item.motionPhotoUri }}
                style={styles.gridImage}
                contentFit="cover"
              />
              <View style={styles.gridBadge}>
                <Text style={styles.gridBadgeText}>LIVE</Text>
              </View>
            </Pressable>
          )}
        />
      )}

      <LivePhotoViewerModal
        item={selected}
        onClose={() => setSelected(null)}
        onDelete={handleDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#27272a',
  },
  headerTitle: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  headerCount: { color: '#a1a1aa', fontSize: 13, fontWeight: '500' },
  backButton: { paddingVertical: 4, paddingRight: 8 },
  backText: { color: '#bfdbfe', fontSize: 14, fontWeight: '600' },
  emptyState: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10,
  },
  emptyTitle: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  emptySubtitle: { color: '#a1a1aa', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  gridContent: { paddingBottom: 24 },
  gridRow: { gap: GRID_GAP, marginBottom: GRID_GAP },
  gridItem: { width: ITEM_SIZE, height: ITEM_SIZE, backgroundColor: '#18181b' },
  gridImage: { width: '100%', height: '100%' },
  gridBadge: {
    position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
  },
  gridBadgeText: { color: '#facc15', fontSize: 10, fontWeight: '700' },
});
