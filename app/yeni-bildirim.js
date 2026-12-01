
import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { useRouter } from 'expo-router';

// Kamera ve galeri işlemleri
import * as ImagePicker from 'expo-image-picker';

// GPS ve adres işlemleri
import * as Location from 'expo-location';

// Titreşim ve dokunsal geri bildirim işlemleri
import * as Haptics from 'expo-haptics';

// Kendi oluşturduğumuz ortak buton
import Buton from '../components/Buton';

// Daha önce yazdığımız kayıt fonksiyonları
import {
  fotografKaydet,
  bildirimKaydet,
} from '../utils/storage';


// Kullanıcının seçebileceği sorun kategorileri
const KATEGORILER = [
  'Altyapı',
  'Elektrik',
  'İnternet',
  'Temizlik',
  'Donanım',
  'Diğer',
];


export default function YeniBildirim() {

  const router = useRouter();

  // Kullanıcının yazdığı sorun başlığı
  const [baslik, setBaslik] = useState('');

  // Kullanıcının yazdığı sorun açıklaması
  const [aciklama, setAciklama] = useState('');

  // Başlangıçta seçili kategori Altyapı
  const [kategori, setKategori] = useState('Altyapı');

  // Seçilen veya çekilen fotoğrafın dosya adresi
  const [fotograf, setFotograf] = useState(null);

  // Telefonun enlem ve boylam bilgileri
  const [konum, setKonum] = useState(null);

  // Koordinatlardan elde edilen adres
  const [adres, setAdres] = useState('');

  // Konum alma işleminin devam edip etmediği
  const [konumYukleniyor, setKonumYukleniyor] =
    useState(false);

  // Bildirimin kaydedilip kaydedilmediğini kontrol eder
  const [kaydediliyor, setKaydediliyor] =
    useState(false);


  // 1. KAMERA İLE FOTOĞRAF ÇEKME

  async function fotografCek() {
    try {

      // Kullanıcıdan kamera erişim izni iste
      const izin =
        await ImagePicker.requestCameraPermissionsAsync();

      // Kullanıcı izin vermediyse uyarı göster
      if (!izin.granted) {
        Alert.alert(
          'İzin gerekli',
          'Kamera erişimine izin vermelisiniz.'
        );

        // Fonksiyonu burada bitir
        return;
      }

      // Telefonun kamerasını aç
      const sonuc = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });

      // Kullanıcı fotoğraf çekmeyi iptal etmediyse
      if (!sonuc.canceled) {

        // Fotoğrafın dosya adresini state'e kaydet
        setFotograf(sonuc.assets[0].uri);
      }

    } catch (hata) {

      // Kamera açılırken hata oluşursa uyarı göster
      Alert.alert('Hata', 'Kamera açılamadı.');
    }
  }


  // 2. GALERİDEN FOTOĞRAF SEÇME

  async function galeridenSec() {
    try {

      // Telefonun fotoğraf seçme ekranını aç
      const sonuc =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.6,
        });

      // Kullanıcı fotoğraf seçmeyi iptal etmediyse
      if (!sonuc.canceled) {

        // Seçilen fotoğrafın adresini state'e kaydet
        setFotograf(sonuc.assets[0].uri);
      }

    } catch (hata) {

      // Galeri açılamazsa uyarı göster
      Alert.alert('Hata', 'Galeri açılamadı.');
    }
  }


  // 3. MEVCUT KONUMU ALMA

  async function konumAl() {

    // Konum alma işlemi başladı
    setKonumYukleniyor(true);

    try {

      // Kullanıcıdan konum erişim izni iste
      const izin =
        await Location.requestForegroundPermissionsAsync();

      // Kullanıcı izin vermediyse uyarı göster
      if (!izin.granted) {
        Alert.alert(
          'İzin gerekli',
          'Konum erişimine izin vermelisiniz.'
        );

        return;
      }

      // Telefonun konum servisi açık mı kontrol et
      const servisAcik =
        await Location.hasServicesEnabledAsync();

      // Konum servisi kapalıysa uyarı göster
      if (!servisAcik) {
        Alert.alert(
          'Konum kapalı',
          'Cihazın konum servisini açınız.'
        );

        return;
      }

      // Telefonun mevcut konumunu al
      const sonuc =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      // Gelen veriden sadece enlem ve boylamı al
      const koordinatlar = {
        latitude: sonuc.coords.latitude,
        longitude: sonuc.coords.longitude,
      };

      // Koordinatları state'e kaydet
      setKonum(koordinatlar);

      // Önceden alınmış adres varsa temizle
      setAdres('');


      // KOORDİNATLARI ADRESE DÖNÜŞTÜRME

      try {

        const adresler =
          await Location.reverseGeocodeAsync(
            koordinatlar
          );

        // En az bir adres bulunmuşsa
        if (adresler.length > 0) {

          // Gelen ilk adresi al
          const a = adresler[0];

          // Adres parçalarını tek bir metinde birleştir
          const adresMetni = [
            a.street,
            a.district,
            a.city || a.subregion,
            a.region,
            a.country,
          ]
            .filter(Boolean)
            .join(', ');

          // Adres metnini state'e kaydet
          setAdres(adresMetni);
        }

      } catch (hata) {

        // Adres bulunamasa da koordinatlar korunur
        setAdres('Adres bilgisi alınamadı.');
      }

    } catch (hata) {

      // Konum alınırken hata oluşursa uyarı göster
      Alert.alert('Hata', 'Konum alınamadı.');

    } finally {

      // İşlem başarılı veya başarısız olsa da
      // yükleniyor durumunu kapat
      setKonumYukleniyor(false);
    }
  }


  // 4. BİLDİRİMİ KAYDETME

  async function kaydet() {

    // Kayıt işlemi devam ediyorsa tekrar başlatma
    if (kaydediliyor) return;


    // Başlık ve açıklama boş mu kontrol et
    if (!baslik.trim() || !aciklama.trim()) {
      Alert.alert(
        'Eksik bilgi',
        'Başlık ve açıklama giriniz.'
      );

      return;
    }


    // Fotoğraf eklenmiş mi kontrol et
    if (!fotograf) {
      Alert.alert(
        'Eksik bilgi',
        'Fotoğraf ekleyiniz.'
      );

      return;
    }


    // Konum bilgisi alınmış mı kontrol et
    if (!konum) {
      Alert.alert(
        'Eksik bilgi',
        'Konum bilgisi alınız.'
      );

      return;
    }


    // Kayıt işlemi başladı
    setKaydediliyor(true);

    try {

      // Şu anki zamandan bir bildirim ID'si oluştur
      const id = Date.now().toString();

      // Fotoğrafı kalıcı dosya klasörüne kopyala
      const kaliciFotograf =
        await fotografKaydet(fotograf, id);


      // Bütün bildirim bilgilerini bir nesnede topla
      const yeniBildirim = {
        id: id,
        baslik: baslik.trim(),
        aciklama: aciklama.trim(),
        kategori: kategori,
        fotograf: kaliciFotograf,
        konum: konum,
        adres: adres,
        tarih: new Date().toISOString(),
        durum: 'Beklemede',
      };


      // Bildirimi AsyncStorage içerisine kaydet
      await bildirimKaydet(yeniBildirim);


      // Başarılı kayıt sonrası dokunsal geri bildirim ver
      try {

        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );

      } catch (hata) {

        // Titreşim desteklenmiyorsa kayıt yine başarılıdır
        console.log('Haptics kullanılamadı.');
      }


      // Kullanıcıya başarılı kayıt mesajı göster
      Alert.alert(
        'Başarılı',
        'Bildiriminiz kaydedildi.',
        [
          {
            text: 'Tamam',

            // Tamam butonuna basıldığında listeye geç
            onPress: () =>
              router.replace('/bildirimler'),
          },
        ]
      );

    } catch (hata) {

      // Kayıt sırasında hata oluşursa uyarı göster
      Alert.alert(
        'Hata',
        'Bildirim kaydedilemedi.'
      );

    } finally {

      // Kayıt işlemi sona erdi
      setKaydediliyor(false);
    }
  }


  // 5. SAYFANIN ARAYÜZÜ

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >

      {/* FOTOĞRAF ALANI */}

      <Text style={styles.etiket}>
        Sorunun fotoğrafı
      </Text>

      {fotograf ? (

        // Fotoğraf varsa ekranda göster
        <Image
          source={{ uri: fotograf }}
          style={styles.fotograf}
        />

      ) : (

        // Fotoğraf yoksa boş fotoğraf alanını göster
        <View style={styles.fotografBos}>
          <Text style={{ fontSize: 45 }}>📷</Text>
          <Text>Henüz fotoğraf eklenmedi.</Text>
        </View>

      )}


      {/* KAMERA VE GALERİ BUTONLARI */}

      <View style={styles.satir}>

        <View style={{ flex: 1 }}>
          <Buton
            baslik="Kamera"
            onPress={fotografCek}
            disabled={kaydediliyor}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Buton
            baslik="Galeri"
            renk="#89A376"
            onPress={galeridenSec}
            disabled={kaydediliyor}
          />
        </View>

      </View>


      {/* SORUN BAŞLIĞI */}

      <Text style={styles.etiket}>
        Sorun başlığı
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Örn: Kaldırım arızası"
        value={baslik}
        onChangeText={setBaslik}
      />


      {/* KATEGORİ SEÇİMİ */}

      <Text style={styles.etiket}>
        Sorun kategorisi
      </Text>

      <View style={styles.kategoriler}>

        {KATEGORILER.map(item => (

          <Pressable
            key={item}

            // Basılan kategoriyi seç
            onPress={() => setKategori(item)}

            style={[
              styles.kategori,

              // Bu kategori seçiliyse özel stil uygula
              kategori === item && styles.seciliKategori,
            ]}
          >

            <Text
              style={{
                color: kategori === item
                  ? '#FFFFFF'
                  : '#0F4E77',
              }}
            >
              {item}
            </Text>

          </Pressable>

        ))}

      </View>


      {/* SORUN AÇIKLAMASI */}

      <Text style={styles.etiket}>
        Açıklama
      </Text>

      <TextInput
        style={[styles.input, styles.aciklama]}
        placeholder="Sorunu ayrıntılı olarak açıklayınız."
        value={aciklama}
        onChangeText={setAciklama}
        multiline
      />


      {/* KONUM ALMA ALANI */}

      <Text style={styles.etiket}>
        Konum bilgisi
      </Text>

      <Buton
        baslik={
          konumYukleniyor
            ? 'Konum alınıyor...'
            : '📍 Mevcut Konumumu Al'
        }
        onPress={konumAl}
        disabled={konumYukleniyor || kaydediliyor}
      />


      {/* Konum alınırken dönen yükleme göstergesi */}

      {konumYukleniyor && (
        <ActivityIndicator
          size="large"
          color="#0F4E77"
        />
      )}


      {/* Konum bilgisi varsa koordinatları ve adresi göster */}

      {konum && (
        <View style={styles.konumKart}>

          <Text style={styles.konumBaslik}>
            ✓ Konum alındı
          </Text>

          <Text>
            Enlem: {konum.latitude.toFixed(6)}
          </Text>

          <Text>
            Boylam: {konum.longitude.toFixed(6)}
          </Text>

          <Text>
            Adres: {adres || 'Adres bulunamadı.'}
          </Text>

        </View>
      )}


      {/* BİLDİRİMİ KAYDET BUTONU */}

      <Buton
        baslik={
          kaydediliyor
            ? 'Kaydediliyor...'
            : 'Bildirimi Kaydet'
        }
        renk="#89A376"
        onPress={kaydet}
        disabled={kaydediliyor || konumYukleniyor}
      />

    </ScrollView>
  );
}


// 6. SAYFANIN TASARIM ÖZELLİKLERİ

const styles = StyleSheet.create({

  container: {
    padding: 20,
    gap: 10,
    paddingBottom: 40,
    backgroundColor: '#F5F7F9',
    flexGrow: 1,
  },

  etiket: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F4E77',
    marginTop: 5,
  },

  fotograf: {
    width: '100%',
    height: 210,
    borderRadius: 12,
  },

  fotografBos: {
    height: 180,
    borderRadius: 12,
    backgroundColor: '#E7BD8B',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  satir: {
    flexDirection: 'row',
    gap: 10,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
  },

  aciklama: {
    minHeight: 100,
    textAlignVertical: 'top',
  },

  kategoriler: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  kategori: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FAD272',
    borderRadius: 20,
  },

  seciliKategori: {
    backgroundColor: '#0F4E77',
  },

  konumKart: {
    padding: 15,
    backgroundColor: '#E5EDDF',
    borderRadius: 10,
    gap: 6,
  },

  konumBaslik: {
    fontWeight: 'bold',
    color: '#0F4E77',
  },

});
