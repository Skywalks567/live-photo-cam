import { StyleSheet } from 'react-native';

export const viewfinderStyles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  gridLineV1: {
    position: 'absolute', top: 0, bottom: 0, left: '33.33%',
    width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  gridLineV2: {
    position: 'absolute', top: 0, bottom: 0, left: '66.66%',
    width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  gridLineH1: {
    position: 'absolute', left: 0, right: 0, top: '33.33%',
    height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  gridLineH2: {
    position: 'absolute', left: 0, right: 0, top: '66.66%',
    height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  badge: {
    position: 'absolute', top: 12, left: 12,
    backgroundColor: 'rgba(248, 250, 252, 0.9)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  badgeText: { color: '#0f172a', fontSize: 11, fontWeight: '700' },
  reticle: {
    position: 'absolute', top: '50%', left: '50%',
    width: 68, height: 68, marginLeft: -34, marginTop: -34,
  },
  corner: { position: 'absolute', width: 14, height: 14, borderColor: 'rgba(15, 23, 42, 0.65)' },
  tl: { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 4 },
  zoomPill: {
    position: 'absolute', bottom: 14, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 8, paddingVertical: 5, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  zoomBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 14 },
  zoomBtnActive: { backgroundColor: '#bfdbfe' },
  zoomText: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },
  zoomTextActive: { color: '#0f172a', fontWeight: '700' },
});

