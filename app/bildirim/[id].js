import { useState, useCallback } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
  Pressable,
  Share,
} from 'react-native';

import {
  useLocalSearchParams,
  useRouter,
  useFocusEffect,
} from 'expo-router';

import MapView, { Marker } from 'react-native-maps';

import { Ionicons } from '@expo/vector-icons';

import Buton from '../../components/Buton';

import {
  bildirimGetir,
  bildirimSil,
  bildirimGuncelle,
} from '../../utils/storage';

import {
  RENKLER,
  DURUMLAR,
  DURUM_RENKLERI,
  KATEGORI_RENKLERI,
} from '../../tema';


export default function BildirimDetay() {

  const router = useRouter();

  // Sayfaya gönderilen bildirim ID'sini al
  const { id } = useLocalSearchParams();

  const [bildirim, setBildirim] = useState(null);

  const [yukleniyor, setYukleniyor] = useState(true);

  const [guncelleniyor, setGuncelleniyor] =
    useState(false);


  // Sayfa her açıldığında güncel bildirimi oku
  useFocusEffect(
    useCallback(() => {

      let aktif = true;

      async function veriGetir() {

        try {

          const sonuc = await bildirimGetir(id);

          if (aktif) setBildirim(sonuc);

        } catch (hata) {

          if (aktif) {
            Alert.alert('Bildirim okunamadı.');
          }

        } finally {

          if (aktif) setYukleniyor(false);
        }
      }

      veriGetir();

      return () => {
        aktif = false;
      };

    }, [id])
  );


  // 1. Harici harita uygulamasını aç
  async function haritadaAc() {

    const { latitude, longitude } = bildirim.konum;

    // Koordinatlardan Google Maps bağlantısı oluştur
    const url =
      'https://www.google.com/maps/search/?api=1' +
      `&query=${latitude},${longitude}`;

    try {

      await Linking.openURL(url);

    } catch (hata) {

      Alert.alert('Hata', 'Harita açılamadı.');
    }
  }


  // 2. Bildirimin durumunu güncelle
  async function durumDegistir(yeniDurum) {

    if (guncelleniyor) return;

    setGuncelleniyor(true);

    try {

      // Yeni durumu AsyncStorage içerisine kaydet
      const sonuc = await bildirimGuncelle(id, {
        durum: yeniDurum,
      });

      // Ekrandaki bildirimi de güncelle
      setBildirim(sonuc);

      Alert.alert(
        'Başarılı',
        'Bildirim durumu güncellendi.'
      );

    } catch (hata) {

      Alert.alert(
        'Hata',
        'Bildirim durumu güncellenemedi.'
      );

    } finally {

      setGuncelleniyor(false);
    }
  }


  // 3. Bildirimi başka uygulamalarla paylaş
  async function paylas() {

    const { latitude, longitude } = bildirim.konum;

    const haritaLinki =
      'https://www.google.com/maps/search/?api=1' +
      `&query=${latitude},${longitude}`;

    // Paylaşılacak metni oluştur
    const mesaj =
      `AKILLI KAMPÜS BİLDİRİMİ\n\n` +
      `Başlık: ${bildirim.baslik}\n` +
      `Kategori: ${bildirim.kategori}\n` +
      `Açıklama: ${bildirim.aciklama}\n` +
      `Durum: ${bildirim.durum}\n` +
      `Tarih: ${new Date(bildirim.tarih)
        .toLocaleString('tr-TR')}\n` +
      `Konum: ${haritaLinki}`;

    // Konumun da paylaşılacağını kullanıcıya bildir
    Alert.alert(
      'Bildirimi Paylaş',
      'Bildirim metni ve konum bağlantısı paylaşılacaktır.',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Paylaş',
          onPress: async () => {

            try {

              await Share.share({
                message: mesaj,
              });

            } catch (hata) {

              Alert.alert(
                'Hata',
                'Bildirim paylaşılamadı.'
              );
            }
          },
        },
      ]
    );
  }


  // 4. Bildirimi sil
  function sil() {

    Alert.alert(
      'Bildirimi Sil',
      'Bu bildirimi silmek istediğinize emin misiniz?',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',

          onPress: async () => {

            try {

              await bildirimSil(id);

              router.back();

            } catch (hata) {

              Alert.alert(
                'Hata',
                'Bildirim silinemedi.'
              );
            }
          },
        },
      ]
    );
  }


  // Veri yüklenirken göster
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


  // Bildirim bulunamadığında göster
  if (!bildirim) {

    return (
      <View style={styles.orta}>

        <Ionicons
          name="alert-circle-outline"
          size={60}
          color={RENKLER.pembe}
        />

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
    >

      {/* Bildirimin fotoğrafı */}
      <Image
        source={{ uri: bildirim.fotograf }}
        style={styles.fotograf}
      />


      {/* Bildirim bilgileri */}
      <View style={styles.kart}>

        <View style={styles.satir}>

          <Text style={styles.kategori}>
            {bildirim.kategori}
          </Text>

          <View style={[
            styles.etiket,
            {
              backgroundColor:
                DURUM_RENKLERI[bildirim.durum]
                || RENKLER.sari,
            },
          ]}>

            <Text style={styles.etiketYazi}>
              {bildirim.durum}
            </Text>

          </View>

        </View>

        <Text style={styles.baslik}>
          {bildirim.baslik}
        </Text>

        <Text style={styles.aciklama}>
          {bildirim.aciklama}
        </Text>

        <Text style={styles.tarih}>
          Tarih: {new Date(bildirim.tarih)
            .toLocaleString('tr-TR')}
        </Text>

      </View>


      {/* Bildirim durumunu değiştirme */}
      <View style={styles.kart}>

        <Text style={styles.altBaslik}>
          Bildirim Durumu
        </Text>

        <View style={styles.durumlar}>

          {DURUMLAR.map(item => (

            <Pressable
              key={item}
              disabled={
                guncelleniyor ||
                bildirim.durum === item
              }
              onPress={() => durumDegistir(item)}
              style={[
                styles.durumButon,
                {
                  backgroundColor:
                    DURUM_RENKLERI[item],
                },
                bildirim.durum === item &&
                  styles.seciliDurum,
              ]}
            >

              <Text style={styles.etiketYazi}>
                {bildirim.durum === item
                  ? '✓ '
                  : ''}
                {item}
              </Text>

            </Pressable>

          ))}

        </View>

      </View>


      {/* Konum bilgileri */}
      <View style={styles.kart}>

        <View style={styles.satir}>

          <Text style={styles.altBaslik}>
            Konum Bilgisi
          </Text>

          <Ionicons
            name="location-outline"
            size={25}
            color={RENKLER.lacivert}
          />

        </View>

        <Text style={styles.aciklama}>
          {bildirim.adres || 'Adres bulunamadı.'}
        </Text>

        <Text>
          Enlem:
          {' '}
          {bildirim.konum.latitude.toFixed(6)}
        </Text>

        <Text>
          Boylam:
          {' '}
          {bildirim.konum.longitude.toFixed(6)}
        </Text>

      </View>


      {/* Uygulama içerisindeki harita */}
      <MapView
        style={styles.harita}
        initialRegion={{
          latitude: bildirim.konum.latitude,
          longitude: bildirim.konum.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >

        <Marker
          coordinate={bildirim.konum}
          title={bildirim.baslik}
          description={bildirim.kategori}
          pinColor={
            KATEGORI_RENKLERI[bildirim.kategori]
            || RENKLER.lacivert
          }
        />

      </MapView>


      {/* Harici harita bağlantısı */}
      <Buton
        baslik="📍 Haritada Aç"
        onPress={haritadaAc}
      />


      {/* Düzenleme ekranını aç */}
      <Buton
        baslik="✏️ Bildirimi Düzenle"
        renk={RENKLER.yesil}
        onPress={() =>
          router.push({
            pathname: '/duzenle/[id]',
            params: { id },
          })
        }
      />


      {/* Paylaşım ekranını aç */}
      <Buton
        baslik="Bildirimi Paylaş"
        renk={RENKLER.lacivert}
        onPress={paylas}
      />


      {/* Bildirimi sil */}
      <Buton
        baslik="Bildirimi Sil"
        renk={RENKLER.pembe}
        onPress={sil}
      />

    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
    backgroundColor: RENKLER.arkaPlan,
  },

  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },

  fotograf: {
    width: '100%',
    height: 240,
    borderRadius: 16,
  },

  kart: {
    backgroundColor: RENKLER.beyaz,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  satir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  baslik: {
    fontSize: 25,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  altBaslik: {
    fontSize: 19,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  kategori: {
    color: RENKLER.lacivert,
    fontWeight: 'bold',
  },

  aciklama: {
    fontSize: 16,
    lineHeight: 24,
    color: RENKLER.yazi,
  },

  tarih: {
    color: '#64748B',
    fontSize: 13,
  },

  etiket: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  etiketYazi: {
    fontWeight: 'bold',
    color: RENKLER.lacivert,
    fontSize: 12,
  },

  durumlar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  durumButon: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  seciliDurum: {
    borderColor: RENKLER.lacivert,
  },

  harita: {
    width: '100%',
    height: 250,
    borderRadius: 16,
  },

});