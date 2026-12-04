import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { LivePhotoRecord } from '@/types/livePhoto';
import { formatCardDate, formatDurationLabel, formatTimeShort } from '@/utils/galleryFormatters';

interface FeaturedLiveCardProps {
  item: LivePhotoRecord;
  onPress: () => void;
  onLongPress: () => void;
  onToggleFavorite: () => void;
}

export function FeaturedLiveCard({ item, onPress, onLongPress, onToggleFavorite }: FeaturedLiveCardProps) {
  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Latest Moment</Text>
        <Text style={styles.headerTime}>{formatTimeShort(item.createdAt)}</Text>
      </View>

      <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={onPress} onLongPress={onLongPress}>
        <View style={styles.mediaBox}>
          <Image source={{ uri: item.motionPhotoUri }} style={styles.image} contentFit="cover" />
          <View style={styles.liveBadge}>
            <Ionicons name="radio-button-on" size={11} color="#bfdbfe" />
            <Text style={styles.liveBadgeText}>Live {formatDurationLabel(item.durationMs)}</Text>
          </View>
          <View style={styles.playPill}>
            <Ionicons name="play" size={12} color="#0b1120" />
            <Text style={styles.playText}>Play</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View>
            <Text style={styles.footerTitle}>Live Moment • {formatCardDate(item.createdAt)}</Text>
            <Text style={styles.footerSub}>Motion Photo • {formatDurationLabel(item.durationMs)}</Text>
          </View>
          <TouchableOpacity style={styles.heartBtn} onPress={onToggleFavorite}>
            <Ionicons
              name={item.isFavorite ? 'heart' : 'heart-outline'}
              size={18}
              color={item.isFavorite ? '#f43f5e' : '#cbd5e1'}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 8, marginBottom: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  headerTitle: { color: '#f8fafc', fontSize: 17, fontWeight: '700' },
  headerTime: { color: '#94a3b8', fontSize: 12, fontWeight: '500' },
  card: {
    borderRadius: 20, overflow: 'hidden', backgroundColor: '#111827',
    borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.16)',
  },
  mediaBox: { width: '100%', aspectRatio: 1.05, backgroundColor: '#1e293b' },
  image: { width: '100%', height: '100%' },
  liveBadge: {
    position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(11, 17, 32, 0.78)',
  },
  liveBadgeText: { color: '#f8fafc', fontSize: 11, fontWeight: '700' },
  playPill: {
    position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#f8fafc',
  },
  playText: { color: '#0b1120', fontSize: 12, fontWeight: '700' },
  footer: {
    paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0f172a',
  },
  footerTitle: { color: '#f8fafc', fontSize: 14, fontWeight: '700' },
  footerSub: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  heartBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#1e293b',
    alignItems: 'center', justifyContent: 'center',
  },
});
