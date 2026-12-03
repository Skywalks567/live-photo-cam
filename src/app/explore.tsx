import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type LivePhotoRecord,
  deleteLivePhoto,
  listLivePhotos,
} from '@/services/livePhotoStorage';

const NUM_COLUMNS = 3;
const GRID_GAP = 2;
const ITEM_SIZE =
  (Dimensions.get('window').width - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

function LivePhotoViewerModal({
  item,
  onClose,
  onDelete,
}: {
  item: LivePhotoRecord | null;
  onClose: () => void;
  onDelete: (id: number) => void;
}) {
  const [isPlayingLive, setIsPlayingLive] = useState(false);

  const player = useVideoPlayer(item?.videoUri ?? null, (videoPlayer) => {
    videoPlayer.loop = true;
  });

  const startLivePlayback = () => {
    if (!item) return;
    setIsPlayingLive(true);
    player.currentTime = 0;
    player.play();
  };

  const stopLivePlayback = () => {
    setIsPlayingLive(false);
    player.pause();
    player.currentTime = 0;
  };

  const handleDelete = () => {
    if (!item) return;
    Alert.alert('Hapus Live Photo?', 'Foto akan dihapus dari galeri aplikasi.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          stopLivePlayback();
          onDelete(item.id);
        },
      },
    ]);
  };

  return (
    <Modal
      visible={Boolean(item)}
      animationType="fade"
      transparent={false}
      onRequestClose={() => {
        stopLivePlayback();
        onClose();
      }}>
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Pressable
            style={styles.modalButton}
            onPress={() => {
              stopLivePlayback();
              onClose();
            }}>
            <Text style={styles.modalButtonText}>Tutup</Text>
          </Pressable>

          <View style={[styles.livePill, isPlayingLive && styles.livePillActive]}>
            <Text style={styles.livePillText}>
              {isPlayingLive ? 'MEMUTAR LIVE' : 'TAHAN UNTUK PUTAR'}
            </Text>
          </View>

          <Pressable style={styles.modalButton} onPress={handleDelete}>
            <Text style={[styles.modalButtonText, styles.deleteText]}>Hapus</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.viewerStage}
          onPressIn={startLivePlayback}
          onPressOut={stopLivePlayback}>
          {item ? (
            <>
              <Image
                source={{ uri: item.motionPhotoUri }}
                style={styles.viewerMedia}
                contentFit="contain"
              />
              <VideoView
                player={player}
                style={[
                  styles.viewerMedia,
                  styles.videoOverlay,
                  !isPlayingLive && styles.hiddenVideo,
                ]}
                contentFit="contain"
                nativeControls={false}
              />
            </>
          ) : null}
        </Pressable>

        <View style={styles.modalFooter}>
          <Text style={styles.footerHint}>
            Tahan layar untuk memutar Live Photo. File .jpg sudah tersimpan di
            galeri HP dan siap dikirim lewat WhatsApp.
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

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
        <Text style={styles.headerTitle}>Galeri Live Photo</Text>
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
            <Pressable
              style={styles.gridItem}
              onPress={() => setSelected(item)}>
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
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#27272a',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  headerCount: {
    color: '#a1a1aa',
    fontSize: 13,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 10,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#a1a1aa',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  gridContent: {
    paddingBottom: 96,
  },
  gridRow: {
    gap: GRID_GAP,
    marginBottom: GRID_GAP,
  },
  gridItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    backgroundColor: '#18181b',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  gridBadgeText: {
    color: '#facc15',
    fontSize: 10,
    fontWeight: '700',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  deleteText: {
    color: '#ef4444',
  },
  livePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  livePillActive: {
    backgroundColor: '#facc15',
  },
  livePillText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  viewerStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewerMedia: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    position: 'absolute',
    inset: 0,
  },
  hiddenVideo: {
    opacity: 0,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  footerHint: {
    color: '#a1a1aa',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
