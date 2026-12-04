import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { GalleryOptionsMenu } from '@/components/gallery/GalleryOptionsMenu';
import { GalleryFilter } from '@/types/livePhoto';

interface GalleryHeaderProps {
  totalCount: number;
  sizeLabel: string;
  selectedCount: number;
  scanning: boolean;
  activeFilter: GalleryFilter;
  onSelectFilter: (filter: GalleryFilter) => void;
  onCancelSelection: () => void;
  onBatchDelete: () => void;
  onScanGallery: () => void;
  onImportVideo: () => void;
}

const FILTERS: { key: GalleryFilter; label: string; icon?: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'all', label: 'All' },
  { key: '3s', label: '3.0s' },
  { key: '2s', label: '2.0s' },
  { key: '1.5s', label: '1.5s' },
  { key: 'favorites', label: 'Favorites', icon: 'heart-outline' },
];

export function GalleryHeader(p: GalleryHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const selectionMode = p.selectedCount > 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        {selectionMode ? (
          <>
            <TouchableOpacity style={styles.pillBtn} onPress={p.onCancelSelection}>
              <Text style={styles.pillText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.selectionTitle}>{p.selectedCount} selected</Text>
            <TouchableOpacity style={styles.deleteBtn} onPress={p.onBatchDelete}>
              <Ionicons name="trash-outline" size={16} color="#fecaca" />
              <Text style={styles.deleteText}>Delete ({p.selectedCount})</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.titleGroup}>
              <TouchableOpacity style={styles.circleBtn} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={20} color="#e2e8f0" />
              </TouchableOpacity>
              <View>
                <Text style={styles.title}>Live Photo Gallery</Text>
                <Text style={styles.subtitle}>
                  {p.totalCount} {p.totalCount === 1 ? 'moment' : 'moments'} • {p.sizeLabel}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.circleBtn} onPress={() => setMenuOpen(true)}>
              {p.scanning ? (
                <ActivityIndicator size="small" color="#bfdbfe" />
              ) : (
                <Ionicons name="options-outline" size={20} color="#e2e8f0" />
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
      {!selectionMode && (
        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = p.activeFilter === f.key;
            return (
              <TouchableOpacity key={f.key} style={[styles.chip, active && styles.chipActive]} onPress={() => p.onSelectFilter(f.key)}>
                {f.icon && <Ionicons name={f.icon} size={13} color={active ? '#0b1120' : '#cbd5e1'} />}
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      <GalleryOptionsMenu
        visible={menuOpen} scanning={p.scanning} onClose={() => setMenuOpen(false)}
        onImportVideo={p.onImportVideo} onScanGallery={p.onScanGallery}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleGroup: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  circleBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#1e293b',
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.16)',
  },
  title: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  subtitle: { color: '#94a3b8', fontSize: 12, marginTop: 1 },
  filterRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 11, paddingVertical: 7,
    borderRadius: 999, backgroundColor: '#111827', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  chipActive: { backgroundColor: '#bfdbfe', borderColor: '#bfdbfe' },
  chipText: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#0b1120' },
  pillBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#1e293b' },
  pillText: { color: '#e2e8f0', fontSize: 13, fontWeight: '600' },
  selectionTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#7f1d1d',
  },
  deleteText: { color: '#fecaca', fontSize: 13, fontWeight: '700' },
});
