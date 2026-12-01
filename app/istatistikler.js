import { useState, useCallback } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import { useFocusEffect } from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { bildirimleriGetir } from '../utils/storage';

import {
  RENKLER,
  KATEGORILER,
  KATEGORI_RENKLERI,
  DURUMLAR,
  DURUM_RENKLERI,
} from '../tema';


export default function Istatistikler() {

  const [bildirimler, setBildirimler] = useState([]);


  // Sayfa her açıldığında güncel kayıtları oku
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


  // Toplam bildirim sayısı
  const toplam = bildirimler.length;


  // Her kategoride kaç bildirim olduğunu hesapla
  const kategoriVerileri = KATEGORILER.map(item => ({

    ad: item,

    sayi: bildirimler.filter(
      bildirim => bildirim.kategori === item
    ).length,

    renk: KATEGORI_RENKLERI[item],

  }));


  // Her durumda kaç bildirim olduğunu hesapla
  const durumVerileri = DURUMLAR.map(item => ({

    ad: item,

    sayi: bildirimler.filter(
      bildirim => bildirim.durum === item
    ).length,

    renk: DURUM_RENKLERI[item],

  }));


  // En yüksek kategori sayısını bul
  // Hiç kayıt yoksa sıfıra bölmemek için 1 kullan
  const enYuksek = Math.max(
    1,
    ...kategoriVerileri.map(item => item.sayi)
  );


  // Belirtilen durumdaki bildirimleri say
  function durumSayisi(durum) {

    return bildirimler.filter(
      item => item.durum === durum
    ).length;
  }


  // Bildirim sayısının toplam içindeki yüzdesini hesapla
  function yuzde(sayi) {

    if (toplam === 0) return '0';

    return ((sayi / toplam) * 100).toFixed(1);
  }


  // İstatistik kartlarında gösterilecek bilgiler
  const kartlar = [
    {
      ad: 'Toplam',
      sayi: toplam,
      renk: RENKLER.sari,
      ikon: 'clipboard-outline',
    },
    {
      ad: 'Beklemede',
      sayi: durumSayisi('Beklemede'),
      renk: RENKLER.bal,
      ikon: 'time-outline',
    },
    {
      ad: 'İşlemde',
      sayi: durumSayisi('İşlemde'),
      renk: RENKLER.pembe,
      ikon: 'construct-outline',
    },
    {
      ad: 'Çözüldü',
      sayi: durumSayisi('Çözüldü'),
      renk: RENKLER.yesil,
      ikon: 'checkmark-circle-outline',
    },
  ];


  return (
    <ScrollView
      contentContainerStyle={styles.container}
    >

      <View style={styles.banner}>

        <Ionicons
          name="bar-chart-outline"
          size={40}
          color={RENKLER.sari}
        />

        <Text style={styles.bannerBaslik}>
          Kampüs İstatistikleri
        </Text>

        <Text style={styles.bannerYazi}>
          Bildirimlerin güncel dağılımını incele.
        </Text>

      </View>


      {/* Toplam ve durum kartları */}
      <View style={styles.kartlar}>

        {kartlar.map(item => (

          <View
            key={item.ad}
            style={[
              styles.sayiKart,
              { backgroundColor: item.renk },
            ]}
          >

            <Ionicons
              name={item.ikon}
              size={27}
              color={
                item.ad === 'İşlemde'
                  ? RENKLER.beyaz
                  : RENKLER.lacivert
              }
            />

            <Text style={[
              styles.sayi,
              item.ad === 'İşlemde' && {
                color: RENKLER.beyaz,
              },
            ]}>
              {item.sayi}
            </Text>

            <Text style={[
              styles.kartYazi,
              item.ad === 'İşlemde' && {
                color: RENKLER.beyaz,
              },
            ]}>
              {item.ad}
            </Text>

          </View>

        ))}

      </View>


      {/* Kategori dağılımı çubuk grafiği */}
      <View style={styles.grafikKart}>

        <Text style={styles.altBaslik}>
          Kategoriye Göre Bildirimler
        </Text>

        {kategoriVerileri.map(item => (

          <View key={item.ad} style={styles.grafikSatir}>

            <Text style={styles.grafikEtiket}>
              {item.ad}
            </Text>

            <View style={styles.cubukArkaPlan}>

              <View style={{
                height: '100%',

                // Bildirim sayısına göre çubuk genişliği
                width:
                  `${(item.sayi / enYuksek) * 100}%`,

                backgroundColor: item.renk,

                borderRadius: 5,
              }}/>

            </View>

            <Text style={styles.grafikSayi}>
              {item.sayi}
            </Text>

          </View>

        ))}

      </View>


      {/* Bildirim durumlarının yüzdelik dağılımı */}
      <View style={styles.grafikKart}>

        <Text style={styles.altBaslik}>
          Bildirim Durumları
        </Text>

        {toplam > 0 ? (

          <View style={styles.dagilimCubugu}>

            {durumVerileri
              .filter(item => item.sayi > 0)
              .map(item => (

                <View
                  key={item.ad}
                  style={{
                    flex: item.sayi,
                    backgroundColor: item.renk,
                  }}
                />

              ))}

          </View>

        ) : (

          <Text style={styles.bilgi}>
            Henüz grafik oluşturacak bildirim yok.
          </Text>

        )}


        {/* Durum renkleri ve yüzdeleri */}
        {durumVerileri.map(item => (

          <View
            key={item.ad}
            style={styles.durumSatir}
          >

            <View style={[
              styles.nokta,
              { backgroundColor: item.renk },
            ]}/>

            <Text style={styles.durumAdi}>
              {item.ad}
            </Text>

            <Text style={styles.grafikSayi}>
              {item.sayi} adet
            </Text>

            <Text style={styles.yuzde}>
              %{yuzde(item.sayi)}
            </Text>

          </View>

        ))}

      </View>


      {/* Çözülen bildirimlerin oranı */}
      <View style={styles.cozumKart}>

        <Ionicons
          name="checkmark-circle-outline"
          size={35}
          color={RENKLER.lacivert}
        />

        <Text style={styles.altBaslik}>
          Çözüm Oranı
        </Text>

        <Text style={styles.cozumSayi}>
          %{yuzde(durumSayisi('Çözüldü'))}
        </Text>

        <Text style={styles.bilgi}>
          Toplam {toplam} bildirimin
          {' '}
          {durumSayisi('Çözüldü')} tanesi çözüldü.
        </Text>

      </View>

    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
    backgroundColor: RENKLER.arkaPlan,
    flexGrow: 1,
  },

  banner: {
    backgroundColor: RENKLER.lacivert,
    padding: 22,
    borderRadius: 18,
    gap: 10,
  },

  bannerBaslik: {
    fontSize: 25,
    fontWeight: 'bold',
    color: RENKLER.beyaz,
  },

  bannerYazi: {
    color: RENKLER.sari,
    lineHeight: 21,
  },

  kartlar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  sayiKart: {
    width: '48%',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    gap: 6,
  },

  sayi: {
    fontSize: 32,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  kartYazi: {
    fontSize: 15,
    fontWeight: '600',
    color: RENKLER.lacivert,
  },

  grafikKart: {
    backgroundColor: RENKLER.beyaz,
    padding: 18,
    borderRadius: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  altBaslik: {
    fontSize: 19,
    color: RENKLER.lacivert,
    fontWeight: 'bold',
  },

  grafikSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  grafikEtiket: {
    width: 75,
    color: RENKLER.yazi,
    fontSize: 13,
  },

  cubukArkaPlan: {
    flex: 1,
    height: 18,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
  },

  grafikSayi: {
    fontSize: 13,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  dagilimCubugu: {
    height: 30,
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
  },

  durumSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  nokta: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },

  durumAdi: {
    flex: 1,
    color: RENKLER.yazi,
  },

  yuzde: {
    width: 60,
    textAlign: 'right',
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  cozumKart: {
    backgroundColor: RENKLER.yesil,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },

  cozumSayi: {
    fontSize: 35,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  bilgi: {
    color: RENKLER.yazi,
    textAlign: 'center',
    lineHeight: 21,
  },

});