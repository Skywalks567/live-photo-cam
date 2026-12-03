import { StyleSheet } from 'react-native';

export const cameraControlStyles = StyleSheet.create({
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10,
  },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconCircle: {
    width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.85)', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  iconCircleActive: { backgroundColor: '#bfdbfe', borderColor: '#bfdbfe' },
  iconText: { color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
  iconTextActive: { color: '#0f172a' },
  ratioChip: {
    paddingHorizontal: 11, paddingVertical: 6, borderRadius: 14,
    backgroundColor: 'rgba(30, 41, 59, 0.85)', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  ratioText: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },
  livePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18,
    backgroundColor: 'rgba(30, 41, 59, 0.9)', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  livePillRecording: { backgroundColor: 'rgba(220, 38, 38, 0.9)', borderColor: '#ef4444' },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#94a3b8' },
  liveDotRecording: { backgroundColor: '#ffffff' },
  livePillText: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },
  durationRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingTop: 10, paddingBottom: 10,
  },
  durationPill: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16,
    backgroundColor: 'rgba(30, 41, 59, 0.85)', borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  durationPillActive: { backgroundColor: '#f8fafc', borderColor: '#f8fafc' },
  durationText: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },
  durationTextActive: { color: '#0f172a', fontWeight: '700' },
  statusToast: {
    alignSelf: 'center', marginBottom: 8, backgroundColor: 'rgba(15, 23, 42, 0.9)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
  },
  statusText: { color: '#f8fafc', fontSize: 12, fontWeight: '500' },
  bottomSection: { paddingHorizontal: 22, paddingBottom: 14, gap: 14 },
  shutterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  thumbBtn: {
    width: 48, height: 48, borderRadius: 12, overflow: 'hidden',
    backgroundColor: 'rgba(30, 41, 59, 0.8)', borderWidth: 1.5, borderColor: 'rgba(148, 163, 184, 0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbEmpty: { color: '#94a3b8', fontSize: 10, fontWeight: '600' },
  countBadge: {
    position: 'absolute', bottom: 2, right: 2, backgroundColor: '#f8fafc',
    paddingHorizontal: 5, paddingVertical: 1, borderRadius: 6,
  },
  countText: { color: '#0f172a', fontSize: 10, fontWeight: '700' },
  shutterOuter: {
    width: 78, height: 78, borderRadius: 39, borderWidth: 3, borderColor: '#bfdbfe',
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  shutterOuterRec: { borderColor: '#ef4444' },
  shutterDisabled: { opacity: 0.5 },
  shutterInner: {
    width: 62, height: 62, borderRadius: 31, backgroundColor: '#bfdbfe',
    alignItems: 'center', justifyContent: 'center',
  },
  shutterInnerRec: { width: 30, height: 30, borderRadius: 6, backgroundColor: '#ef4444' },
  shutterRing: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2.5,
    borderColor: '#0f172a', borderTopColor: 'transparent',
  },
  modeBar: {
    alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(30, 41, 59, 0.85)', padding: 4, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  modeTab: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16 },
  modeTabActive: { backgroundColor: '#bfdbfe' },
  modeTabText: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  modeTabTextActive: { color: '#0f172a', fontWeight: '700' },
});
