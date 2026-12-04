import { StyleSheet } from 'react-native';

export const captureReviewStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#27272a',
  },
  cancelText: { color: '#94a3b8', fontSize: 15, fontWeight: '600' },
  title: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  saveBtn: {
    backgroundColor: '#bfdbfe', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 16,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { color: '#0f172a', fontSize: 13, fontWeight: '700' },
  stage: { flex: 1, backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center' },
  media: { width: '100%', height: '100%' },
  controls: { backgroundColor: '#0f172a', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  modeSwitch: {
    flexDirection: 'row', backgroundColor: '#1e293b', padding: 4, borderRadius: 16, gap: 4,
  },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#bfdbfe' },
  modeText: { color: '#cbd5e1', fontSize: 13, fontWeight: '600' },
  modeTextActive: { color: '#0f172a', fontWeight: '700' },
  timeLabel: { color: '#f8fafc', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  stepRow: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  stepBtn: {
    backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
  },
  stepText: { color: '#f8fafc', fontSize: 12, fontWeight: '600' },
  playBtn: {
    backgroundColor: '#bfdbfe', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12,
  },
  playText: { color: '#0f172a', fontSize: 12, fontWeight: '700' },
  photoHint: { color: '#94a3b8', fontSize: 12, textAlign: 'center', paddingVertical: 4 },
});

