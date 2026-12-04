import { StyleSheet } from 'react-native';

export const videoPickerStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#27272a',
  },
  title: { color: '#ffffff', fontSize: 17, fontWeight: '700' },
  cancelText: { color: '#bfdbfe', fontSize: 14, fontWeight: '600' },
  saveBtn: {
    backgroundColor: '#bfdbfe', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 14,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { color: '#0f172a', fontSize: 13, fontWeight: '700' },
  hint: {
    color: '#94a3b8', fontSize: 12, paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#111827',
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { color: '#94a3b8', fontSize: 14, textAlign: 'center' },
  videoRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#1f2937',
  },
  videoName: { color: '#f8fafc', fontSize: 14, fontWeight: '600', flex: 1, marginRight: 12 },
  videoDuration: { color: '#bfdbfe', fontSize: 13, fontWeight: '600' },
  stage: { flex: 1, backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center' },
  video: { width: '100%', height: '100%' },
  controls: { paddingHorizontal: 16, paddingVertical: 16, gap: 12, backgroundColor: '#0f172a' },
  timeLabel: { color: '#f8fafc', fontSize: 13, fontWeight: '600', textAlign: 'center' },
  progressTrack: {
    height: 6, borderRadius: 3, backgroundColor: '#1e293b', overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#bfdbfe' },
  stepRow: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  stepBtn: {
    backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
  },
  stepText: { color: '#f8fafc', fontSize: 12, fontWeight: '600' },
  playBtn: {
    backgroundColor: '#bfdbfe', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12,
  },
  playText: { color: '#0f172a', fontSize: 12, fontWeight: '700' },
});

