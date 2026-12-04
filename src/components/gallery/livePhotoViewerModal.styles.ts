import { StyleSheet } from 'react-native';

export const viewerModalStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  button: { paddingHorizontal: 10, paddingVertical: 6 },
  buttonText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  deleteText: { color: '#ef4444' },
  livePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  livePillActive: { backgroundColor: '#facc15' },
  livePillText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  stage: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  media: { width: '100%', height: '100%' },
  videoOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  hidden: { opacity: 0 },
  footer: { paddingHorizontal: 20, paddingVertical: 16 },
  footerHint: {
    color: '#a1a1aa',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});

