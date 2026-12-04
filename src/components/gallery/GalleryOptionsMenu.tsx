import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface GalleryOptionsMenuProps {
  visible: boolean;
  scanning: boolean;
  onClose: () => void;
  onImportVideo: () => void;
  onScanGallery: () => void;
}

export function GalleryOptionsMenu({
  visible,
  scanning,
  onClose,
  onImportVideo,
  onScanGallery,
}: GalleryOptionsMenuProps) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              onClose();
              onImportVideo();
            }}
          >
            <Ionicons name="videocam-outline" size={18} color="#bfdbfe" />
            <Text style={styles.menuText}>Import Video</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.menuItem}
            disabled={scanning}
            onPress={() => {
              onClose();
              onScanGallery();
            }}
          >
            <Ionicons name="sync-outline" size={18} color={scanning ? '#64748b' : '#e2e8f0'} />
            <Text style={[styles.menuText, scanning && styles.menuTextDisabled]}>
              {scanning ? 'Scanning Gallery...' : 'Scan Device Gallery'}
            </Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.35)',
  },
  menuCard: {
    position: 'absolute',
    top: 64,
    right: 16,
    minWidth: 210,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.22)',
    overflow: 'hidden',
    elevation: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  menuText: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '600',
  },
  menuTextDisabled: {
    color: '#64748b',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.14)',
  },
});

