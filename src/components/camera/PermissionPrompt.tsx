import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PermissionPromptProps {
  onRequestPermissions: () => void;
}

export function PermissionPrompt({ onRequestPermissions }: PermissionPromptProps) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Izin Diperlukan</Text>
      <Text style={styles.body}>
        Aplikasi membutuhkan akses Kamera, Mikrofon, dan Galeri agar bisa
        merekam Live Photo dan menyimpannya untuk dikirim lewat WhatsApp.
      </Text>
      <Pressable style={styles.button} onPress={onRequestPermissions}>
        <Text style={styles.buttonText}>Berikan Izin</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  body: {
    color: '#a1a1aa',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    marginTop: 8,
    backgroundColor: '#facc15',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  buttonText: {
    color: '#09090b',
    fontSize: 15,
    fontWeight: '700',
  },
});

