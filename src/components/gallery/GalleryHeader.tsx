import { router } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { galleryScreenStyles as styles } from '@/components/gallery/galleryScreen.styles';

interface GalleryHeaderProps {
  totalCount: number;
  selectedCount: number;
  scanning: boolean;
  onCancelSelection: () => void;
  onBatchDelete: () => void;
  onScanGallery: () => void;
  onImportVideo: () => void;
}

export function GalleryHeader({
  totalCount,
  selectedCount,
  scanning,
  onCancelSelection,
  onBatchDelete,
  onScanGallery,
  onImportVideo,
}: GalleryHeaderProps) {
  const selectionMode = selectedCount > 0;

  return (
    <View style={styles.header}>
      <Pressable
        style={styles.backButton}
        onPress={() => (selectionMode ? onCancelSelection() : router.back())}>
        <Text style={styles.backText}>{selectionMode ? 'Batal' : '← Kamera'}</Text>
      </Pressable>

      <Text style={styles.headerTitle}>
        {selectionMode ? `${selectedCount} dipilih` : `Galeri (${totalCount})`}
      </Text>

      {selectionMode ? (
        <Pressable style={styles.deleteButton} onPress={onBatchDelete}>
          <Text style={styles.deleteButtonText}>Hapus ({selectedCount})</Text>
        </Pressable>
      ) : (
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable style={styles.scanButton} onPress={onImportVideo}>
            <Text style={styles.scanText}>+ Video</Text>
          </Pressable>
          <Pressable style={styles.scanButton} onPress={onScanGallery} disabled={scanning}>
            {scanning ? (
              <ActivityIndicator size="small" color="#0f172a" />
            ) : (
              <Text style={styles.scanText}>Pindai</Text>
            )}
          </Pressable>
        </View>
      )}
    </View>
  );
}
