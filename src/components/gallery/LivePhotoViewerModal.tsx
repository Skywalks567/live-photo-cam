import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { viewerModalStyles as styles } from '@/components/gallery/livePhotoViewerModal.styles';
import type { LivePhotoRecord } from '@/types/livePhoto';

interface LivePhotoViewerModalProps {
  item: LivePhotoRecord | null;
  onClose: () => void;
  onDelete: (id: number) => void;
}

export function LivePhotoViewerModal({
  item,
  onClose,
  onDelete,
}: LivePhotoViewerModalProps) {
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

          <Pressable style={styles.button} onPress={handleDelete}>
            <Text style={[styles.buttonText, styles.deleteText]}>Hapus</Text>
          </Pressable>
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
              <VideoView
                player={player}
                style={[styles.media, styles.videoOverlay, !isPlayingLive && styles.hidden]}
                contentFit="contain"
                nativeControls={false}
              />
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
