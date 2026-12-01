import { useState, useCallback } from 'react';

import {
  View,
  Text,
  TextInput,
  Image,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import {
  useRouter,
  useFocusEffect,
} from 'expo-router';

import { Ionicons } from '@expo/vector-icons';

import { bildirimleriGetir } from '../utils/storage';

import {
  RENKLER,
  KATEGORILER,
  DURUM_RENKLERI,
} from '../tema';


// Filtre seçeneklerinin başına Tümü ekle
const FILTRELER = ['Tümü', ...KATEGORILER];


export default function Bildirimler() {

  const router = useRouter();

  // Kayıtlı bildirimleri tutar
  const [bildirimler, setBildirimler] = useState([]);

  // Seçilen kategoriyi tutar
  const [filtre, setFiltre] = useState('Tümü');

  // Kullanıcının aradığı metni tutar
  const [arama, setArama] = useState('');


  // Sayfa her açıldığında kayıtları yeniden oku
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


  // Kategoriye ve aranan metne göre filtreleme yap
  const filtreliListe = bildirimler.filter(item => {

    const kategoriUygun =
      filtre === 'Tümü' ||
      item.kategori === filtre;

    // Aranan metni küçük harfe dönüştür
    const aranan =
      arama.trim().toLocaleLowerCase('tr-TR');

    // Başlıkta veya açıklamada aranan metin var mı?
    const metinUygun =
      item.baslik.toLocaleLowerCase('tr-TR')
        .includes(aranan) ||
      item.aciklama.toLocaleLowerCase('tr-TR')
        .includes(aranan);

    // Her iki koşul da doğruysa bildirimi göster
    return kategoriUygun && metinUygun;
  });


  // Her bildirim için bir kart oluştur
  function kartOlustur({ item }) {

    return (
      <Pressable
        style={styles.kart}
        onPress={() =>
          router.push({
            pathname: '/bildirim/[id]',
            params: { id: item.id },
          })
        }
      >

        {/* Bildirimin fotoğrafı */}
        <Image
          source={{ uri: item.fotograf }}
          style={styles.fotograf}
        />

        <View style={styles.kartIcerik}>

          <View style={styles.ustSatir}>

            <View style={styles.kategoriEtiket}>
              <Text style={styles.kategoriYazi}>
                {item.kategori}
              </Text>
            </View>

            <View style={[
              styles.durumEtiket,
              {
                backgroundColor:
                  DURUM_RENKLERI[item.durum]
                  || RENKLER.sari,
              },
            ]}>
              <Text style={styles.durum}>
                {item.durum}
              </Text>
            </View>

          </View>

          <Text style={styles.baslik}>
            {item.baslik}
          </Text>

          <Text
            numberOfLines={2}
            style={styles.aciklama}
          >
            {item.aciklama}
          </Text>

          <View style={styles.altSatir}>

            <Text style={styles.tarih}>
              {new Date(item.tarih)
                .toLocaleString('tr-TR')}
            </Text>

            <Ionicons
              name="chevron-forward"
              size={22}
              color={RENKLER.lacivert}
            />

          </View>

        </View>

      </Pressable>
    );
  }


  return (
    <View style={styles.container}>

      {/* Arama kutusu */}
      <View style={styles.aramaAlani}>

        <Ionicons
          name="search-outline"
          size={22}
          color={RENKLER.lacivert}
        />

        <TextInput
          style={styles.arama}
          value={arama}
          onChangeText={setArama}
          placeholder="Bildirim ara..."
          placeholderTextColor="#94A3B8"
        />

        {arama !== '' && (
          <Pressable onPress={() => setArama('')}>
            <Ionicons
              name="close-circle"
              size={22}
              color={RENKLER.pembe}
            />
          </Pressable>
        )}

      </View>


      {/* Kategori filtreleri */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtreler}
        >

          {FILTRELER.map(item => (

            <Pressable
              key={item}
              onPress={() => setFiltre(item)}
              style={[
                styles.filtre,
                filtre === item && styles.secili,
              ]}
            >

              <Text style={{
                color: filtre === item
                  ? RENKLER.beyaz
                  : RENKLER.lacivert,
                fontWeight: '600',
              }}>
                {item}
              </Text>

            </Pressable>

          ))}

        </ScrollView>
      </View>


      <Text style={styles.sonuc}>
        {filtreliListe.length} bildirim bulundu.
      </Text>


      {/* Bildirim listesi */}
      <FlatList
        data={filtreliListe}
        renderItem={kartOlustur}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        ListEmptyComponent={
          <View style={styles.bos}>

            <Ionicons
              name="clipboard-outline"
              size={65}
              color={RENKLER.lacivert}
            />

            <Text style={styles.bosBaslik}>
              Bildirim bulunamadı
            </Text>

            <Text style={styles.aciklama}>
              Gösterilecek bildirim bulunamadı.
            </Text>

          </View>
        }
      />

    </View>
  );
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 16,
    gap: 12,
    backgroundColor: RENKLER.arkaPlan,
  },

  aramaAlani: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RENKLER.beyaz,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
    paddingHorizontal: 14,
    gap: 10,
  },

  arama: {
    flex: 1,
    paddingVertical: 14,
    color: RENKLER.yazi,
    fontSize: 16,
  },

  filtreler: {
    gap: 8,
  },

  filtre: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: RENKLER.sari,
    borderRadius: 20,
  },

  secili: {
    backgroundColor: RENKLER.lacivert,
  },

  sonuc: {
    color: '#64748B',
    fontWeight: '500',
  },

  kart: {
    backgroundColor: RENKLER.beyaz,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
  },

  fotograf: {
    width: '100%',
    height: 190,
  },

  kartIcerik: {
    padding: 16,
    gap: 10,
  },

  ustSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  kategoriEtiket: {
    backgroundColor: RENKLER.lacivert,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  kategoriYazi: {
    color: RENKLER.beyaz,
    fontWeight: 'bold',
    fontSize: 12,
  },

  durumEtiket: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  durum: {
    fontSize: 12,
    color: RENKLER.lacivert,
    fontWeight: 'bold',
  },

  baslik: {
    fontSize: 21,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

  aciklama: {
    color: RENKLER.yazi,
    lineHeight: 21,
  },

  altSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  tarih: {
    fontSize: 12,
    color: '#64748B',
  },

  bos: {
    alignItems: 'center',
    paddingTop: 70,
    gap: 15,
  },

  bosBaslik: {
    fontSize: 20,
    fontWeight: 'bold',
    color: RENKLER.lacivert,
  },

});