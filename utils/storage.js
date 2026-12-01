import AsyncStorage from
  '@react-native-async-storage/async-storage';

import * as FileSystem from 'expo-file-system/legacy';

// Bildirimlerin saklanacağı anahtar
const ANAHTAR = 'kampus_bildirimleri';


// 1. Bütün bildirimleri getir
export async function bildirimleriGetir() {

  const veri = await AsyncStorage.getItem(ANAHTAR);

  // Kayıt varsa JavaScript dizisine dönüştür
  // Kayıt yoksa boş dizi döndür
  return veri ? JSON.parse(veri) : [];
}


// 2. Yeni bildirim kaydet
export async function bildirimKaydet(bildirim) {

  // Eski kayıtları getir
  const mevcutBildirimler = await bildirimleriGetir();

  // Yeni bildirimi listenin başına ekle
  const yeniListe = [
    bildirim,
    ...mevcutBildirimler,
  ];

  // Listeyi telefonun depolama alanına kaydet
  await AsyncStorage.setItem(
    ANAHTAR,
    JSON.stringify(yeniListe)
  );
}


// 3. ID değerine göre bildirim getir
export async function bildirimGetir(id) {

  const liste = await bildirimleriGetir();

  // ID değeri eşleşen bildirimi bul
  return liste.find(item => item.id === id);
}


// 4. Bildirim güncelle
export async function bildirimGuncelle(id, yeniBilgiler) {

  const liste = await bildirimleriGetir();

  // Güncellenecek bildirimin var olup olmadığını kontrol et
  const mevcutBildirim = liste.find(
    item => item.id === id
  );

  if (!mevcutBildirim) {
    throw new Error('Bildirim bulunamadı.');
  }

  // Sadece ID değeri eşleşen bildirimi değiştir
  const yeniListe = liste.map(item =>
    item.id === id
      ? { ...item, ...yeniBilgiler }
      : item
  );

  // Güncellenmiş listeyi telefona kaydet
  await AsyncStorage.setItem(
    ANAHTAR,
    JSON.stringify(yeniListe)
  );

  // Güncellenen bildirimi geri döndür
  return yeniListe.find(item => item.id === id);
}


// 5. Bildirim sil
export async function bildirimSil(id) {

  const liste = await bildirimleriGetir();

  // Silinecek bildirimi bul
  const silinecek = liste.find(
    item => item.id === id
  );

  // Silinecek bildirim dışındaki kayıtları al
  const yeniListe = liste.filter(
    item => item.id !== id
  );

  // Güncellenmiş listeyi kaydet
  await AsyncStorage.setItem(
    ANAHTAR,
    JSON.stringify(yeniListe)
  );

  // Silinen bildirimin fotoğrafı varsa onu da sil
  if (silinecek?.fotograf) {
    try {

      await FileSystem.deleteAsync(
        silinecek.fotograf,
        { idempotent: true }
      );

    } catch (hata) {
      console.log('Fotoğraf silinemedi:', hata);
    }
  }
}


// 6. Fotoğrafı kalıcı klasöre kopyala
export async function fotografKaydet(uri, id) {

  // Fotoğrafların saklanacağı klasör
  const klasor =
    FileSystem.documentDirectory + 'bildirimler/';

  // Klasörü oluştur
  await FileSystem.makeDirectoryAsync(
    klasor,
    { intermediates: true }
  );

  // Fotoğrafın dosya uzantısını bul
  const uzanti =
    uri.split('?')[0].match(/\.[a-zA-Z0-9]+$/)?.[0]
    || '.jpg';

  // Fotoğrafın yeni dosya adresini oluştur
  const yeniYol = klasor + id + uzanti;

  // Fotoğrafı kalıcı klasöre kopyala
  await FileSystem.copyAsync({
    from: uri,
    to: yeniYol,
  });

  // Yeni dosya adresini döndür
  return yeniYol;
}