import { Dimensions, StyleSheet } from 'react-native';

const NUM_COLUMNS = 3;
const GRID_GAP = 2;
const ITEM_SIZE =
  (Dimensions.get('window').width - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS;

export const galleryScreenStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#27272a',
  },
  headerTitle: { color: '#ffffff', fontSize: 17, fontWeight: '700' },
  backButton: { paddingVertical: 4, paddingRight: 8 },
  backText: { color: '#bfdbfe', fontSize: 14, fontWeight: '600' },
  scanButton: {
    backgroundColor: '#bfdbfe', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14,
  },
  scanText: { color: '#0f172a', fontSize: 12, fontWeight: '700' },
  deleteButton: {
    backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14,
  },
  deleteButtonDisabled: { opacity: 0.45 },
  deleteButtonText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  emptyState: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10,
  },
  emptyTitle: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  emptySubtitle: { color: '#a1a1aa', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  gridContent: { paddingBottom: 24 },
  gridRow: { gap: GRID_GAP, marginBottom: GRID_GAP },
  gridItem: { width: ITEM_SIZE, height: ITEM_SIZE, backgroundColor: '#18181b' },
  gridImage: { width: '100%', height: '100%' },
  selectedOverlay: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    backgroundColor: 'rgba(191, 219, 254, 0.25)', borderWidth: 2.5, borderColor: '#bfdbfe',
  },
  checkCircle: {
    position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11,
    borderWidth: 1.5, borderColor: '#ffffff', backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  checkCircleActive: { backgroundColor: '#bfdbfe', borderColor: '#bfdbfe' },
  checkMark: { color: '#0f172a', fontSize: 12, fontWeight: '800' },
  gridBadge: {
    position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
  },
  gridBadgeText: { color: '#facc15', fontSize: 10, fontWeight: '700' },
});

