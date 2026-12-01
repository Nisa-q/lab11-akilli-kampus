# 🎓 Akıllı Kampüs

**Geliştiren:** Hayrünnisa Sümer  
**Ders:** Mobil Programlama  
**Hafta:** 11

## Projenin amacı

Kampüste karşılaşılan sorunları fotoğraf, açıklama, kategori ve konum bilgileriyle kaydetmek için geliştirilmiş React Native uygulamasıdır. Sunucu veya uzak veritabanı kullanılmaz; kayıtlar cihazda tutulur.

## Kullanılan teknolojiler

- JavaScript, React Native, Expo, Expo Router
- expo-image-picker: kamera ve galeri
- expo-location: GPS, izinler ve ters coğrafi kodlama
- AsyncStorage: JSON biçiminde kalıcı bildirim verileri
- expo-file-system/legacy: fotoğrafların kalıcı dosya alanına kopyalanması ve silinmesi
- react-native-maps: MapView ve Marker
- expo-haptics: dokunsal geri bildirim
- Linking ve Share: harici harita ve paylaşım
- StyleSheet ve Expo Vector Icons: arayüz

## Temel özellikler

Kamera ve galeriden fotoğraf ekleme, izin kontrolü, GPS ve adres alma, zorunlu alan doğrulaması, bildirim oluşturma, listeleme, kategori filtreleme, arama, dinamik detay ekranı, harita, harici harita bağlantısı ve onaylı silme. Fotoğraflar dosya alanında, fotoğraf adresleri ve diğer bildirim bilgileri AsyncStorage içinde saklanacak şekilde tasarlanmıştır.

## Yapay zekâ destekli geliştirmeler

1. **Durum güncelleme:** Beklemede, İşlemde ve Çözüldü seçenekleri ile kayıt güncelleme.
2. **Kampüs haritası:** Bütün bildirimleri kategori renklerine göre işaretleme.
3. **Paylaşma:** Bildirim metnini ve Google Maps bağlantısını sistem paylaşım ekranına aktarma.
4. **Düzenleme:** Başlık, açıklama ve kategoriyi değiştirirken fotoğraf ve konumu koruma.
5. **İstatistikler:** Kategori grafiği, durum dağılımı ve çözüm oranı.

Bu özelliklerin kodları hazırlanmıştır; aşağıdaki ekran görüntüleri ek özelliklerin cihaz üzerinde çalıştığını henüz doğrulamamaktadır.

## Dosya yapısı

```text
akilli-kampus/
├── app/
│   ├── _layout.js
│   ├── index.js
│   ├── yeni-bildirim.js
│   ├── bildirimler.js
│   ├── bildirim/[id].js
│   ├── duzenle/[id].js
│   ├── kampus-haritasi.js
│   └── istatistikler.js
├── components/Buton.js
├── utils/storage.js
├── tema.js
├── app.json
├── package.json
└── README.md
```

## Çalıştırma

```bash
npm install
npx expo start --go --clear
```

QR kodunu fiziksel telefonda Expo Go ile açınız. Kamera ve konum özellikleri için gerekli izinleri veriniz.

## Test sonuçları

1 Aralık 2026 tarihli iPhone / Expo Go ekran görüntülerine göre değerlendirme:

| Test | Sonuç |
|---|---|
| T01 – Uygulamanın açılması | Ana sayfa görüntülendi. |
| T02 – Kamera erişimi | Formda fotoğraf var; kaynağı görüntüden tek başına doğrulanamıyor. |
| T03 – Galeri erişimi | İkinci fotoğraf formda görüntülendi; kaynağı ayrıca doğrulanmalı. |
| T04 – İznin reddedilmesi | Kamera izin uyarısı görüntülendi. |
| T05 – Fotoğraf seçiminin iptali | Doğrulanmadı. |
| T06 – GPS erişimi | Koordinatlar görüntülendi. |
| T07 – Adres bilgisi | Adres görüntülendi. |
| T08 – Eksik veri kontrolü | Başlık/açıklama ve fotoğraf eksikliği uyarıları görüntülendi. |
| T09 – Bildirim kaydetme | Başarılı kayıt mesajı görüldü; liste henüz doğrulanmadı. |
| T10 – Kalıcı veri kontrolü | Doğrulanmadı. |
| T11 – Kategori filtreleme | Doğrulanmadı. |
| T12 – Arama | Doğrulanmadı. |
| T13 – Harita görüntüleme | Doğrulanmadı. |
| T14 – Harici harita | Doğrulanmadı. |
| T15 – Dokunsal geri bildirim | Görselden doğrulanamaz. |
| T16 – Bildirim silme | Doğrulanmadı. |

## Ekran görüntüleri

Ana sayfa, kamera ve konum izinleri, fotoğraf ekleme, GPS ve adres bilgisi, eksik bilgi uyarıları ve başarılı kayıt mesajı kronolojik sırada aşağıda yer almaktadır.

![Akıllı Kampüs – Hafta 11 ekran görüntüleri](./Hayrunnisa_Sumer_Hafta11_Akilli_Kampus.jpg)

## Yapay zekâ kullanımı

ChatGPT'den kod açıklamaları, kurulum hatalarının çözümü, renk paletiyle arayüz tasarımı ve beş geliştirme görevinin kodlarının hazırlanması için destek alınmıştır.

## Gizlilik

Kayıtlar yerel depolamada tutulur. Ekran görüntüleri gerçek konum bilgisi içerebilir; herkese açık paylaşım öncesinde hassas bilgilerin korunmasına dikkat edilmelidir.
