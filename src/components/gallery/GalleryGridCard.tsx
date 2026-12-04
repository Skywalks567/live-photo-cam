import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { LivePhotoRecord } from '@/types/livePhoto';
import { formatCardDate, formatDurationLabel } from '@/utils/galleryFormatters';

interface GalleryGridCardProps {
  item: LivePhotoRecord;
  selected: boolean;
  selectionMode: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onToggleFavorite: () => void;
}

export function GalleryGridCard({
  item,
  selected,
  selectionMode,
  onPress,
  onLongPress,
  onToggleFavorite,
}: GalleryGridCardProps) {
  return (
    <Pressable style={[styles.card, selected && styles.cardSelected]} onPress={onPress} onLongPress={onLongPress}>
      <Image source={{ uri: item.motionPhotoUri }} style={styles.image} contentFit="cover" />
      <View style={styles.topBadge}>
        <Ionicons name="radio-button-on" size={11} color="#bfdbfe" />
        <Text style={styles.topBadgeText}>{formatDurationLabel(item.durationMs)}</Text>
      </View>
      {selectionMode ? (
        <View style={[styles.selectBadge, selected && styles.selectBadgeActive]}>
          {selected && <Ionicons name="checkmark" size={14} color="#0b1120" />}
        </View>
      ) : (
        <TouchableOpacity style={styles.favBadge} hitSlop={8} onPress={onToggleFavorite}>
          <Ionicons
            name={item.isFavorite ? 'heart' : 'heart-outline'}
            size={14}
            color={item.isFavorite ? '#f43f5e' : '#e2e8f0'}
          />
        </TouchableOpacity>
      )}
      <View style={styles.bottomScrim}>
        <Text style={styles.title}>Live Moment</Text>
        <Text style={styles.date}>{formatCardDate(item.createdAt)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48.2%',
    aspectRatio: 0.78,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
  },
  cardSelected: { borderColor: '#bfdbfe', borderWidth: 2 },
  image: { width: '100%', height: '100%' },
  topBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(11, 17, 32, 0.78)',
  },
  topBadgeText: { color: '#f8fafc', fontSize: 11, fontWeight: '700' },
  favBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(11, 17, 32, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#f8fafc',
    backgroundColor: 'rgba(11, 17, 32, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectBadgeActive: { backgroundColor: '#bfdbfe', borderColor: '#bfdbfe' },
  bottomScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(11, 17, 32, 0.72)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { color: '#f8fafc', fontSize: 12, fontWeight: '600' },
  date: { color: '#94a3b8', fontSize: 11 },
});

