
import { Pressable, Text, StyleSheet } from 'react-native';

// Farklı sayfalarda kullanabileceğimiz ortak buton
export default function Buton({
  baslik,
  onPress,
  renk = '#0F4E77',
  disabled = false,
}) {
  return (
    <Pressable
      // true ise butona basılamaz
      disabled={disabled}

      // Butona basıldığında gönderilen fonksiyonu çalıştırır
      onPress={onPress}

      style={({ pressed }) => [
        styles.buton,

        // Butonun arka plan rengini belirler
        { backgroundColor: renk },

        // Pasifse veya basılıyorsa butonu soluk gösterir
        { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
      ]}
    >
      {/* Butonun üzerinde gösterilecek yazı */}
      <Text style={styles.yazi}>{baslik}</Text>

    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 5,
  },

  yazi: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
