import { Stack } from 'expo-router';

import { StatusBar } from 'expo-status-bar';

import { RENKLER } from '../tema';


export default function RootLayout() {

  return (
    <>

      {/* Telefonun üst durum çubuğundaki yazıları beyaz yap */}
      <StatusBar style="light" />

      <Stack
        screenOptions={{

          // Bütün ekranların üst başlık rengi
          headerStyle: {
            backgroundColor: RENKLER.lacivert,
          },

          // Başlık ve geri tuşunun rengi
          headerTintColor: RENKLER.beyaz,

          headerTitleStyle: {
            fontWeight: 'bold',
          },

          // Sayfaların ortak arka plan rengi
          contentStyle: {
            backgroundColor: RENKLER.arkaPlan,
          },
        }}
      >

        {/* Ana sayfa */}
        <Stack.Screen
          name="index"
          options={{
            title: 'Akıllı Kampüs',
          }}
        />

        {/* Yeni bildirim formu */}
        <Stack.Screen
          name="yeni-bildirim"
          options={{
            title: 'Yeni Bildirim',
          }}
        />

        {/* Kayıtlı bildirimlerin listesi */}
        <Stack.Screen
          name="bildirimler"
          options={{
            title: 'Bildirimlerim',
          }}
        />

        {/* Bildirim detay ekranı */}
        <Stack.Screen
          name="bildirim/[id]"
          options={{
            title: 'Bildirim Detayı',
          }}
        />

        {/* Bildirim düzenleme ekranı */}
        <Stack.Screen
          name="duzenle/[id]"
          options={{
            title: 'Bildirimi Düzenle',
          }}
        />

        {/* Bütün bildirimlerin haritası */}
        <Stack.Screen
          name="kampus-haritasi"
          options={{
            title: 'Kampüs Haritası',
          }}
        />

        {/* İstatistik ve grafik ekranı */}
        <Stack.Screen
          name="istatistikler"
          options={{
            title: 'İstatistikler',
          }}
        />

      </Stack>

    </>
  );
}