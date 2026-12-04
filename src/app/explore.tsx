import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FeaturedLiveCard } from '@/components/gallery/FeaturedLiveCard';
import { GalleryGridCard } from '@/components/gallery/GalleryGridCard';
import { GalleryHeader } from '@/components/gallery/GalleryHeader';
import { galleryScreenStyles as styles } from '@/components/gallery/galleryScreen.styles';
import { LivePhotoViewerModal } from '@/components/gallery/LivePhotoViewerModal';
import { VideoCoverPickerModal } from '@/components/gallery/VideoCoverPickerModal';
import { useGalleryActions } from '@/hooks/useGalleryActions';
import { toggleLivePhotoFavorite } from '@/services/livePhotoDb';
import { listLivePhotos } from '@/services/livePhotoStorage';
import type { GalleryFilter, LivePhotoRecord } from '@/types/livePhoto';
import { computeTotalSizeLabel } from '@/utils/galleryFormatters';

export default function GalleryScreen() {
  const [photos, setPhotos] = useState<LivePhotoRecord[]>([]);
  const [selected, setSelected] = useState<LivePhotoRecord | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [showImportModal, setShowImportModal] = useState(false);

  const selectionMode = selectedIds.length > 0;
  const loadPhotos = useCallback(() => setPhotos(listLivePhotos()), []);
  const clearSelection = useCallback(() => setSelectedIds([]), []);
  useFocusEffect(useCallback(() => { loadPhotos(); }, [loadPhotos]));

  const { scanning, handleScanGallery, handleBatchDelete, handleDeleteSingle } =
    useGalleryActions(loadPhotos, clearSelection);

  const sizeLabel = useMemo(() => computeTotalSizeLabel(photos), [photos]);
  const filtered = useMemo(() => {
    if (activeFilter === '3s') return photos.filter((p) => p.durationMs >= 2500);
    if (activeFilter === '2s') return photos.filter((p) => p.durationMs > 1800 && p.durationMs < 2500);
    if (activeFilter === '1.5s') return photos.filter((p) => p.durationMs > 0 && p.durationMs <= 1800);
    if (activeFilter === 'favorites') return photos.filter((p) => p.isFavorite);
    return photos;
  }, [photos, activeFilter]);

  const featured = !selectionMode && filtered.length > 0 ? filtered[0] : null;
  const gridItems = selectionMode ? filtered : filtered.slice(1);
  const toggleSelect = (id: number) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const handleToggleFavorite = (id: number) => {
    const next = toggleLivePhotoFavorite(id);
    setSelected((prev) => (prev && prev.id === id ? { ...prev, isFavorite: next } : prev));
    loadPhotos();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <GalleryHeader
        totalCount={photos.length} sizeLabel={sizeLabel} selectedCount={selectedIds.length}
        scanning={scanning} activeFilter={activeFilter} onSelectFilter={setActiveFilter}
        onCancelSelection={clearSelection} onBatchDelete={() => handleBatchDelete(selectedIds)}
        onScanGallery={handleScanGallery} onImportVideo={() => setShowImportModal(true)}
      />
      <FlatList
        data={gridItems}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {featured && (
              <FeaturedLiveCard
                item={featured}
                onPress={() => setSelected(featured)}
                onLongPress={() => toggleSelect(featured.id)}
                onToggleFavorite={() => handleToggleFavorite(featured.id)}
              />
            )}
            {gridItems.length > 0 && (
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>{selectionMode ? 'Select Moments' : 'Earlier Moments'}</Text>
                <Text style={styles.sectionMeta}>{gridItems.length} {gridItems.length === 1 ? 'capture' : 'captures'}</Text>
              </View>
            )}
          </>
        }
        ListEmptyComponent={!featured ? (
          <View style={styles.emptyBox}>
            <Ionicons name="images-outline" size={36} color="#475569" />
            <Text style={styles.emptyTitle}>{photos.length === 0 ? 'No Live Photos Yet' : 'No Matching Moments'}</Text>
            <Text style={styles.emptySubtitle}>
              {photos.length === 0 ? 'Tap Scan or capture a new Live Photo from the camera.' : 'Try switching the filter above.'}
            </Text>
          </View>
        ) : undefined}
        renderItem={({ item }) => (
          <GalleryGridCard
            item={item} selected={selectedIds.includes(item.id)} selectionMode={selectionMode}
            onLongPress={() => toggleSelect(item.id)}
            onPress={() => (selectionMode ? toggleSelect(item.id) : setSelected(item))}
            onToggleFavorite={() => handleToggleFavorite(item.id)}
          />
        )}
      />
      {!selectionMode && (
        <View style={styles.ctaContainer}>
          <TouchableOpacity style={styles.ctaButton} onPress={() => router.back()}>
            <Ionicons name="camera-outline" size={18} color="#0b1120" />
            <Text style={styles.ctaText}>Capture New Moment</Text>
          </TouchableOpacity>
        </View>
      )}
      <LivePhotoViewerModal
        item={selected} onClose={() => setSelected(null)} onToggleFavorite={handleToggleFavorite}
        onDelete={async (id) => { await handleDeleteSingle(id); setSelected(null); }}
      />
      <VideoCoverPickerModal visible={showImportModal} onClose={() => setShowImportModal(false)} onImported={loadPhotos} />
    </SafeAreaView>
  );
}
