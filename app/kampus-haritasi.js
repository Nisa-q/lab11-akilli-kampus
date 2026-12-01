import { useState, useCallback, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { useFocusEffect } from 'expo-router';

import MapView, { Marker } from 'react-native-maps';

import { Ionicons } from '@expo/vector-icons';

import Buton from '../components/Buton';

import { bildirimleriGetir } from '../utils/storage';

import {
  RENKLER,
  KATEGORILER,
  KATEGORI_RENKLERI,
} from '../tema';


export default function KampusHaritasi() {

  const [bildirimler, setBildirimler] = useState([]);

  const [yukleniyor, setYukleniyor] = useState(true);

  // Haritaya sonradan erişebilmek için kullanılır
  const haritaRef = useRef(null);


  // Sayfa her açıldığında kayıtları getir
  useFocusEffect(
    useCallback(() => {

      let aktif = true;

      async function veriGetir() {

        try {

          const veri = await bildirimleriGetir();

          if (aktif) {

            // Geçerli koordinatı olan bildirimleri al
            setBildirimler(
              veri.filter(item =>
                Number.isFinite(item.konum?.latitude) &&
                Number.isFinite(item.konum?.longitude)
              )
            );
          }

        } catch (hata) {

          if (aktif) {
            Alert.alert(
              'Hata',
              'Bildirimler okunamadı.'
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

    }, [])
  );


  // Haritayı bütün bildirimler görünecek şekilde ayarla
  function tumunuGoster() {

    if (!haritaRef.current) return;

    if (bildirimler.length === 0) return;

    // Tek bildirim varsa doğrudan o konuma yakınlaş
    if (bildirimler.length === 1) {

      haritaRef.current.animateToRegion({
        ...bildirimler[0].konum,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });

      return;
    }

    // Bütün bildirimlerin koordinatlarını al
    const koordinatlar = bildirimler.map(
      item => item.konum
    );

    // Haritayı bütün koordinatlar görünecek şekilde ayarla
    haritaRef.current.fitToCoordinates(
      koordinatlar,
      {
        edgePadding: {
          top: 60,
          right: 60,
          bottom: 60,
          left: 60,
        },
        animated: true,
      }
    );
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


  // Hiç bildirim yoksa boş ekran göster
  if (bildirimler.length === 0) {

    return (
      <View style={styles.orta}>

        <Ionicons
          name="map-outline"
          size={75}
          color={RENKLER.lacivert}
        />

        <Text style={styles.baslik}>
          Henüz bildirim yok
        </Text>

        <Text style={styles.bilgi}>
          Bildirim oluşturduğunda konumlar
          haritada gösterilecektir.
        </Text>

      </View>
    );
  }


  return (
    <View style={styles.container}>

      <View style={styles.ustAlan}>

        <Text style={styles.baslik}>
          Kampüs Haritası
        </Text>

        <Text style={styles.bilgi}>
          Haritada {bildirimler.length} bildirim
          gösteriliyor.
        </Text>

      </View>


      <MapView
        ref={haritaRef}
        style={styles.harita}
        onMapReady={tumunuGoster}
        initialRegion={{
          latitude: bildirimler[0].konum.latitude,
          longitude: bildirimler[0].konum.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >

        {/* Her bildirim için bir harita işaretçisi oluştur */}
        {bildirimler.map(item => (

          <Marker
            key={item.id}
            coordinate={item.konum}
            title={item.baslik}
            description={
              `${item.kategori} - ${item.durum}`
            }
            pinColor={
              KATEGORI_RENKLERI[item.kategori]
              || RENKLER.lacivert
            }
          />

        ))}

      </MapView>


      <Buton
        baslik="Tüm Bildirimleri Göster"
        onPress={tumunuGoster}
      />


      {/* İşaretçi renklerinin anlamlarını göster */}
      <View style={styles.aciklamaKart}>

        <Text style={styles.altBaslik}>
          Kategori Renkleri
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.renkler}
        >

          {KATEGORILER.map(item => (

            <View
              key={item}
              style={styles.kategori}
            >

              <View style={[
                styles.nokta,
                {
                  backgroundColor:
                    KATEGORI_RENKLERI[item],
                },
              ]}/>

              <Text style={styles.kategoriYazi}>
                {item}
              </Text>

            </View>

          ))}

        </ScrollView>

      </View>

    </View>
  );
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: RENKLER.arkaPlan,
    padding: 16,
    gap: 12,
    paddingBottom: 25,
  },

  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    gap: 15,
  },

  ustAlan: {
    backgroundColor: RENKLER.sari,
    borderRadius: 16,
    padding: 18,
    gap: 8,
  },

  baslik: {
    fontSize: 24,
    color: RENKLER.lacivert,
    fontWeight: 'bold',
  },

  bilgi: {
    color: RENKLER.yazi,
    lineHeight: 22,
  },

  harita: {
    flex: 1,
    width: '100%',
    borderRadius: 16,
  },

  aciklamaKart: {
    backgroundColor: RENKLER.beyaz,
    padding: 14,
    borderRadius: 12,
    gap: 12,
  },

  altBaslik: {
    fontSize: 16,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  renkler: {
    gap: 12,
  },

  kategori: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  nokta: {
    width: 13,
    height: 13,
    borderRadius: 7,
  },

  kategoriYazi: {
    fontSize: 13,
    color: RENKLER.yazi,
  },

});