import { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';

import {
  useRouter,
  useLocalSearchParams,
} from 'expo-router';

import Buton from '../../components/Buton';

import {
  bildirimGetir,
  bildirimGuncelle,
} from '../../utils/storage';

import {
  RENKLER,
  KATEGORILER,
} from '../../tema';


export default function BildirimDuzenle() {

  const router = useRouter();

  // Düzenlenecek bildirimin ID'sini al
  const { id } = useLocalSearchParams();

  const [bildirim, setBildirim] = useState(null);

  const [baslik, setBaslik] = useState('');

  const [aciklama, setAciklama] = useState('');

  const [kategori, setKategori] = useState('Altyapı');

  const [yukleniyor, setYukleniyor] = useState(true);

  const [kaydediliyor, setKaydediliyor] =
    useState(false);


  // Eski bildirim bilgilerini form alanlarına getir
  useEffect(() => {

    let aktif = true;

    async function veriGetir() {

      try {

        const veri = await bildirimGetir(id);

        if (aktif && veri) {

          setBildirim(veri);

          // Mevcut bilgileri form kutularına yerleştir
          setBaslik(veri.baslik);
          setAciklama(veri.aciklama);
          setKategori(veri.kategori);
        }

      } catch (hata) {

        if (aktif) {
          Alert.alert(
            'Hata',
            'Bildirim bilgileri okunamadı.'
          );
        }

      } finally {

        if (aktif) setYukleniyor(false);
      }
    }

    veriGetir();

    return () => {
      aktif = false;
    };

  }, [id]);


  // Değiştirilen bilgileri kaydet
  async function kaydet() {

    if (kaydediliyor) return;

    // Başlık ve açıklama boş bırakılamaz
    if (!baslik.trim() || !aciklama.trim()) {

      Alert.alert(
        'Eksik bilgi',
        'Başlık ve açıklama giriniz.'
      );

      return;
    }

    setKaydediliyor(true);

    try {

      // Sadece değiştirilen bilgileri güncelle
      await bildirimGuncelle(id, {
        baslik: baslik.trim(),
        aciklama: aciklama.trim(),
        kategori: kategori,
      });

      Alert.alert(
        'Başarılı',
        'Bildirim güncellendi.',
        [
          {
            text: 'Tamam',
            onPress: () => router.back(),
          },
        ]
      );

    } catch (hata) {

      Alert.alert(
        'Hata',
        'Bildirim güncellenemedi.'
      );

    } finally {

      setKaydediliyor(false);
    }
  }


  if (yukleniyor) {

    return (
      <View style={styles.orta}>
        <ActivityIndicator
          size="large"
          color={RENKLER.lacivert}
        />
      </View>
    );
  }


  if (!bildirim) {

    return (
      <View style={styles.orta}>

        <Text>Bildirim bulunamadı.</Text>

        <Buton
          baslik="Geri Dön"
          onPress={() => router.back()}
        />

      </View>
    );
  }


  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >

      {/* Mevcut fotoğrafı göster */}
      <Image
        source={{ uri: bildirim.fotograf }}
        style={styles.fotograf}
      />

      <View style={styles.bilgiKart}>

        <Text style={styles.baslik}>
          Bildirimini Düzenle
        </Text>

        <Text style={styles.bilgi}>
          Başlık, kategori ve açıklama bilgilerini
          değiştirebilirsin.
          Fotoğraf ve konum bilgileri korunacaktır.
        </Text>

      </View>


      <Text style={styles.etiket}>
        Sorun başlığı
      </Text>

      <TextInput
        style={styles.input}
        value={baslik}
        onChangeText={setBaslik}
        placeholder="Sorun başlığı"
        editable={!kaydediliyor}
      />


      <Text style={styles.etiket}>
        Sorun kategorisi
      </Text>

      <View style={styles.kategoriler}>

        {KATEGORILER.map(item => (

          <Pressable
            key={item}
            disabled={kaydediliyor}
            onPress={() => setKategori(item)}
            style={[
              styles.kategori,
              kategori === item &&
                styles.seciliKategori,
            ]}
          >

            <Text style={{
              color: kategori === item
                ? RENKLER.beyaz
                : RENKLER.lacivert,
            }}>
              {item}
            </Text>

          </Pressable>

        ))}

      </View>


      <Text style={styles.etiket}>
        Açıklama
      </Text>

      <TextInput
        style={[styles.input, styles.aciklama]}
        value={aciklama}
        onChangeText={setAciklama}
        placeholder="Sorunun açıklaması"
        multiline
        editable={!kaydediliyor}
      />


      <Buton
        baslik={
          kaydediliyor
            ? 'Kaydediliyor...'
            : 'Değişiklikleri Kaydet'
        }
        renk={RENKLER.lacivert}
        onPress={kaydet}
        disabled={kaydediliyor}
      />

      <Buton
        baslik="Vazgeç"
        renk={RENKLER.pembe}
        onPress={() => router.back()}
        disabled={kaydediliyor}
      />

    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container: {
    padding: 20,
    gap: 14,
    paddingBottom: 40,
    backgroundColor: RENKLER.arkaPlan,
    flexGrow: 1,
  },

  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  fotograf: {
    width: '100%',
    height: 210,
    borderRadius: 16,
  },

  bilgiKart: {
    backgroundColor: RENKLER.bal,
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },

  baslik: {
    fontSize: 21,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  bilgi: {
    lineHeight: 21,
    color: RENKLER.yazi,
  },

  etiket: {
    fontWeight: 'bold',
    fontSize: 16,
    color: RENKLER.lacivert,
  },

  input: {
    backgroundColor: RENKLER.beyaz,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
    padding: 14,
    fontSize: 16,
    color: RENKLER.yazi,
  },

  aciklama: {
    minHeight: 120,
    textAlignVertical: 'top',
  },

  kategoriler: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  kategori: {
    backgroundColor: RENKLER.sari,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },

  seciliKategori: {
    backgroundColor: RENKLER.lacivert,
  },

});