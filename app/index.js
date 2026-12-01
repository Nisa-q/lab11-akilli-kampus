import { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Pressable,
} from 'react-native';

import {
  useRouter,
  useFocusEffect,
} from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { bildirimleriGetir } from '../utils/storage';

import { RENKLER } from '../tema';


export default function AnaSayfa() {

  const router = useRouter();

  // Kayıtlı bildirimleri tutar
  const [bildirimler, setBildirimler] = useState([]);


  // Ana sayfaya dönüldüğünde kayıtları yeniden oku
  useFocusEffect(
    useCallback(() => {

      let aktif = true;

      bildirimleriGetir()
        .then(veri => {
          if (aktif) setBildirimler(veri);
        })
        .catch(() => {
          if (aktif) {
            Alert.alert('Kayıtlar okunamadı.');
          }
        });

      return () => {
        aktif = false;
      };

    }, [])
  );


  // Bekleyen bildirimleri say
  const bekleyenSayisi = bildirimler.filter(
    item => item.durum === 'Beklemede'
  ).length;


  // İşlemde olan bildirimleri say
  const islemdeSayisi = bildirimler.filter(
    item => item.durum === 'İşlemde'
  ).length;


  // Çözülen bildirimleri say
  const cozulenSayisi = bildirimler.filter(
    item => item.durum === 'Çözüldü'
  ).length;


  // İstatistik kartlarının bilgileri
  const kartlar = [
    {
      baslik: 'Toplam Bildirim',
      sayi: bildirimler.length,
      renk: RENKLER.sari,
      ikon: 'clipboard-outline',
    },
    {
      baslik: 'Beklemede',
      sayi: bekleyenSayisi,
      renk: RENKLER.bal,
      ikon: 'time-outline',
    },
    {
      baslik: 'İşlemde',
      sayi: islemdeSayisi,
      renk: RENKLER.pembe,
      ikon: 'construct-outline',
    },
    {
      baslik: 'Çözüldü',
      sayi: cozulenSayisi,
      renk: RENKLER.yesil,
      ikon: 'checkmark-circle-outline',
    },
  ];


  // Ana sayfadaki geçiş butonlarının bilgileri
  const menuler = [
    {
      baslik: 'Yeni Bildirim Oluştur',
      ikon: 'camera-outline',
      renk: RENKLER.lacivert,
      rota: '/yeni-bildirim',
    },
    {
      baslik: 'Bildirimlerim',
      ikon: 'clipboard-outline',
      renk: RENKLER.yesil,
      rota: '/bildirimler',
    },
    {
      baslik: 'Kampüs Haritası',
      ikon: 'map-outline',
      renk: RENKLER.bal,
      rota: '/kampus-haritasi',
    },
    {
      baslik: 'İstatistikler',
      ikon: 'bar-chart-outline',
      renk: RENKLER.pembe,
      rota: '/istatistikler',
    },
  ];


  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >

      {/* Uygulamanın tanıtım alanı */}
      <View style={styles.banner}>

        <Ionicons
          name="school-outline"
          size={48}
          color={RENKLER.sari}
        />

        <Text style={styles.baslik}>
          Akıllı Kampüs
        </Text>

        <Text style={styles.altBaslik}>
          Birlikte daha iyi bir kampüs.
        </Text>

        <Text style={styles.bannerYazi}>
          Kampüsteki sorunları fotoğraf ve konum
          bilgisiyle kolayca bildir.
        </Text>

      </View>


      {/* Bildirim sayılarını göster */}
      <View style={styles.istatistikler}>

        {kartlar.map(item => (

          <View
            key={item.baslik}
            style={[
              styles.kart,
              { backgroundColor: item.renk },
            ]}
          >

            <Ionicons
              name={item.ikon}
              size={28}
              color={
                item.baslik === 'İşlemde'
                  ? RENKLER.beyaz
                  : RENKLER.lacivert
              }
            />

            <Text style={[
              styles.sayi,
              item.baslik === 'İşlemde' && {
                color: RENKLER.beyaz,
              },
            ]}>
              {item.sayi}
            </Text>

            <Text style={[
              styles.kartYazi,
              item.baslik === 'İşlemde' && {
                color: RENKLER.beyaz,
              },
            ]}>
              {item.baslik}
            </Text>

          </View>

        ))}

      </View>


      <Text style={styles.bolumBaslik}>
        Hızlı İşlemler
      </Text>


      {/* Diğer sayfalara geçiş butonları */}
      {menuler.map(item => (

        <Pressable
          key={item.rota}
          onPress={() => router.push(item.rota)}
          style={({ pressed }) => [
            styles.menu,
            { backgroundColor: item.renk },
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >

          <Ionicons
            name={item.ikon}
            size={27}
            color={
              item.rota === '/kampus-haritasi'
                ? RENKLER.lacivert
                : RENKLER.beyaz
            }
          />

          <Text style={[
            styles.menuYazi,
            item.rota === '/kampus-haritasi' && {
              color: RENKLER.lacivert,
            },
          ]}>
            {item.baslik}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={
              item.rota === '/kampus-haritasi'
                ? RENKLER.lacivert
                : RENKLER.beyaz
            }
          />

        </Pressable>

      ))}


      {/* Kullanım açıklaması */}
      <View style={styles.bilgi}>

        <Text style={styles.bilgiBaslik}>
          Nasıl kullanılır?
        </Text>

        <Text style={styles.bilgiYazi}>
          1. Kampüsteki sorunu fotoğrafla.
        </Text>

        <Text style={styles.bilgiYazi}>
          2. Sorunun açıklamasını yaz.
        </Text>

        <Text style={styles.bilgiYazi}>
          3. Cihazın konumunu al.
        </Text>

        <Text style={styles.bilgiYazi}>
          4. Bildirimini kaydet.
        </Text>

      </View>

      <Text style={styles.imza}>
        Hayrünnisa Sümer | Mobil Programlama
      </Text>

    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container: {
    padding: 18,
    gap: 14,
    paddingBottom: 40,
    backgroundColor: RENKLER.arkaPlan,
    flexGrow: 1,
  },

  banner: {
    backgroundColor: RENKLER.lacivert,
    padding: 24,
    borderRadius: 20,
    gap: 10,
  },

  baslik: {
    fontSize: 30,
    fontWeight: 'bold',
    color: RENKLER.beyaz,
  },

  altBaslik: {
    color: RENKLER.sari,
    fontSize: 17,
    fontWeight: '600',
  },

  bannerYazi: {
    color: RENKLER.beyaz,
    lineHeight: 21,
    fontSize: 14,
  },

  istatistikler: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  kart: {
    width: '48%',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    gap: 6,
  },

  sayi: {
    fontSize: 32,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  kartYazi: {
    color: RENKLER.lacivert,
    fontSize: 14,
    fontWeight: '600',
  },

  bolumBaslik: {
    fontSize: 20,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
    marginTop: 5,
  },

  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 12,
  },

  menuYazi: {
    flex: 1,
    fontSize: 16,
    color: RENKLER.beyaz,
    fontWeight: 'bold',
  },

  bilgi: {
    padding: 20,
    gap: 10,
    backgroundColor: RENKLER.beyaz,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  bilgiBaslik: {
    fontSize: 18,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  bilgiYazi: {
    color: RENKLER.yazi,
    lineHeight: 20,
  },

  imza: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    marginTop: 8,
  },

});