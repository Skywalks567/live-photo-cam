import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GalleryHeader } from '@/components/gallery/GalleryHeader';
import { galleryScreenStyles as styles } from '@/components/gallery/galleryScreen.styles';
import { LivePhotoViewerModal } from '@/components/gallery/LivePhotoViewerModal';
import { VideoCoverPickerModal } from '@/components/gallery/VideoCoverPickerModal';
import { scanDeviceMotionPhotos } from '@/services/galleryScanner';
import { deleteLivePhoto, deleteLivePhotos, listLivePhotos } from '@/services/livePhotoStorage';
import type { LivePhotoRecord } from '@/types/livePhoto';

export default function GalleryScreen() {
  const [photos, setPhotos] = useState<LivePhotoRecord[]>([]);
  const [selected, setSelected] = useState<LivePhotoRecord | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [scanning, setScanning] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const selectionMode = selectedIds.length > 0;
  const loadPhotos = useCallback(() => setPhotos(listLivePhotos()), []);

  useFocusEffect(useCallback(() => { loadPhotos(); }, [loadPhotos]));

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleScanGallery = async () => {
    if (scanning) return;
    setScanning(true);
    try {
      const res = await scanDeviceMotionPhotos(60);
      loadPhotos();
      Alert.alert(
        'Pindai Selesai',
        res.imported > 0
          ? `Ditemukan ${res.imported} Live Photo baru (dari ${res.scanned} foto dicek).`
          : `Tidak ada Live Photo baru (${res.scanned} foto dicek).`
      );
    } catch {
      Alert.alert('Gagal Memindai', 'Tidak bisa membaca foto dari galeri HP.');
    } finally {
      setScanning(false);
    }
  };

  const handleBatchDelete = () => {
    Alert.alert(`Hapus ${selectedIds.length} Live Photo?`, 'Foto terpilih akan dihapus dari aplikasi dan galeri HP.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => { await deleteLivePhotos(selectedIds); setSelectedIds([]); loadPhotos(); },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <GalleryHeader
        totalCount={photos.length}
        selectedCount={selectedIds.length}
        scanning={scanning}
        onCancelSelection={() => setSelectedIds([])}
        onBatchDelete={handleBatchDelete}
        onScanGallery={handleScanGallery}
        onImportVideo={() => setShowImportModal(true)}
      />

      {photos.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Belum Ada Live Photo</Text>
          <Text style={styles.emptySubtitle}>
            Tekan &ldquo;Pindai HP&rdquo; untuk membaca Live Photo dari galeri bawaan, atau rekam dari Kamera.
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item) => String(item.id)}
          numColumns={3}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => {
            const isPicked = selectedIds.includes(item.id);
            return (
              <Pressable
                style={styles.gridItem}
                onLongPress={() => toggleSelect(item.id)}
                onPress={() => (selectionMode ? toggleSelect(item.id) : setSelected(item))}>
                <Image source={{ uri: item.motionPhotoUri }} style={styles.gridImage} contentFit="cover" />
                {isPicked ? <View style={styles.selectedOverlay} /> : null}
                <View style={styles.gridBadge}><Text style={styles.gridBadgeText}>LIVE</Text></View>
                {selectionMode ? (
                  <View style={[styles.checkCircle, isPicked && styles.checkCircleActive]}>
                    {isPicked ? <Text style={styles.checkMark}>✓</Text> : null}
                  </View>
                ) : null}
              </Pressable>
            );
          }}
        />
      )}

      <LivePhotoViewerModal
        item={selected}
        onClose={() => setSelected(null)}
        onDelete={async (id) => { await deleteLivePhoto(id); setSelected(null); loadPhotos(); }}
      />

      <VideoCoverPickerModal
        visible={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImported={loadPhotos}
      />
    </SafeAreaView>
  );
}
