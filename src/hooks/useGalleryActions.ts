import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { scanDeviceMotionPhotos } from '@/services/galleryScanner';
import { deleteLivePhoto, deleteLivePhotos } from '@/services/livePhotoStorage';

export function useGalleryActions(onReload: () => void, clearSelection: () => void) {
  const [scanning, setScanning] = useState(false);

  const handleScanGallery = useCallback(async () => {
    if (scanning) return;
    setScanning(true);
    try {
      const res = await scanDeviceMotionPhotos(60);
      onReload();
      Alert.alert(
        'Scan Complete',
        res.imported > 0
          ? `Found ${res.imported} new Live Photos (${res.scanned} photos checked).`
          : `No new Live Photos found (${res.scanned} photos checked).`,
      );
    } catch {
      Alert.alert('Scan Failed', 'Could not read photos from your device gallery.');
    } finally {
      setScanning(false);
    }
  }, [scanning, onReload]);

  const handleBatchDelete = useCallback(
    (selectedIds: number[]) => {
      Alert.alert(
        `Delete ${selectedIds.length} Live Photos?`,
        'Selected items will be removed from the app and moved to device Trash.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              await deleteLivePhotos(selectedIds);
              clearSelection();
              onReload();
            },
          },
        ],
      );
    },
    [clearSelection, onReload],
  );

  const handleDeleteSingle = useCallback(
    async (id: number) => {
      await deleteLivePhoto(id);
      onReload();
    },
    [onReload],
  );

  return { scanning, handleScanGallery, handleBatchDelete, handleDeleteSingle };
}

