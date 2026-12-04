import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { VideoView } from 'expo-video';
import { Alert, Animated, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { viewerModalStyles as styles } from '@/components/gallery/livePhotoViewerModal.styles';
import { useLivePhotoPlayer } from '@/hooks/useLivePhotoPlayer';
import type { LivePhotoRecord } from '@/types/livePhoto';

interface LivePhotoViewerModalProps {
  item: LivePhotoRecord | null;
  onClose: () => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}

export function LivePhotoViewerModal({
  item,
  onClose,
  onDelete,
  onToggleFavorite,
}: LivePhotoViewerModalProps) {
  const { player, isPlayingLive, videoOpacity, startLivePlayback, stopLivePlayback } =
    useLivePhotoPlayer(item?.videoUri ?? null);

  const handleClose = () => {
    stopLivePlayback();
    onClose();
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
      onRequestClose={handleClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.button} onPress={handleClose}>
            <Text style={styles.buttonText}>Tutup</Text>
          </Pressable>

          <View style={[styles.livePill, isPlayingLive && styles.livePillActive]}>
            <Text style={styles.livePillText}>
              {isPlayingLive ? 'MEMUTAR LIVE' : 'TAHAN UNTUK PUTAR'}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {item && (
              <Pressable style={styles.button} onPress={() => onToggleFavorite(item.id)}>
                <Ionicons name={item.isFavorite ? 'heart' : 'heart-outline'} size={18} color={item.isFavorite ? '#f43f5e' : '#f8fafc'} />
              </Pressable>
            )}
            <Pressable style={styles.button} onPress={handleDelete}>
              <Text style={[styles.buttonText, styles.deleteText]}>Delete</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={styles.stage}
          onPressIn={startLivePlayback}
          onPressOut={stopLivePlayback}>
          {item ? (
            <>
              <Image
                source={{ uri: item.motionPhotoUri }}
                style={styles.media}
                contentFit="contain"
              />
              <Animated.View style={[styles.videoOverlay, { opacity: videoOpacity }]}>
                <VideoView
                  player={player}
                  style={styles.media}
                  contentFit="contain"
                  nativeControls={false}
                />
              </Animated.View>
            </>
          ) : null}
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerHint}>
            Tahan layar untuk memutar Live Photo. File .jpg sudah tersimpan di
            galeri HP dan siap dikirim lewat WhatsApp.
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
