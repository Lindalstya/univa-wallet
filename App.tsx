import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Onboarding } from './src/screens/Onboarding';
import { Masuk } from './src/screens/Masuk';
import { Login } from './src/screens/Login';
import { PinCreate } from './src/screens/Pin';
import { BuatDompet, DompetSiap, Hubungkan, KodeEmail, MasukEmail, VerifikasiHP } from './src/screens/auth';
import { Home, Notifikasi } from './src/screens/home';
import { Konversi, KonfirmasiPin, Scan } from './src/screens/pay';
import { DetailTransaksi } from './src/screens/receipt';
import { PilihAset, TopUp, TopUpKonversi } from './src/screens/topup';
import { Riwayat } from './src/screens/history';
import { KonversiKripto, KonversiLihat } from './src/screens/convert';
import { DetailAkun } from './src/screens/account';
import { Aset } from './src/screens/assets';
import { DetailAset } from './src/screens/detail';
import { Bantuan, DataPribadi, InfoAkun, Keamanan, Pengaturan, Profil, Referral, Tentang } from './src/screens/profile';
import { CekData, FotoKtp, SelfieKtp, Verifying, VerifikasiIntro } from './src/screens/kyc';
import { TabBar, ToastProvider } from './src/kit';
import { Navigator, useNav } from './src/nav';
import { StoreProvider, useStore } from './src/store';
import { colors, useTheme } from './src/theme';

function OnboardingRoute() {
  const nav = useNav();
  return <Onboarding onDone={() => nav.reset('Masuk')} />;
}

function MasukRoute() {
  const nav = useNav();
  const { signInDemo } = useStore();
  return (
    <Masuk
      onGoogle={() => {
        signInDemo('rani.puspita@gmail.com', 'google');
        nav.push('Login');
      }}
      onEmail={() => nav.push('MasukEmail')}
      onCreate={() => nav.push('BuatDompet')}
    />
  );
}

function LoginRoute() {
  const nav = useNav();
  return <Login onBack={nav.pop} onFaceId={() => nav.reset('Home')} onPin={() => nav.push('PinBuat', { then: 'home' })} />;
}

const screens = {
  Onboarding: OnboardingRoute,
  Masuk: MasukRoute,
  Login: LoginRoute,
  BuatDompet,
  VerifikasiHP,
  PinBuat: PinCreate,
  DompetSiap,
  MasukEmail,
  KodeEmail,
  Hubungkan,
  Home,
  Aset,
  Riwayat,
  Profil,
  Notifikasi,
  Scan,
  Konversi,
  KonfirmasiPin,
  DetailTransaksi,
  PilihAset,
  TopUp,
  TopUpKonversi,
  KonversiKripto,
  KonversiLihat,
  DetailAkun,
  DetailAset,
  InfoAkun,
  DataPribadi,
  Keamanan,
  Pengaturan,
  Referral,
  Tentang,
  Bantuan,
  VerifikasiIntro,
  FotoKtp,
  SelfieKtp,
  CekData,
  Verifying,
};

const TABS = ['Home', 'Aset', 'Riwayat', 'Profil'];

function Shell() {
  const t = useTheme();
  return (
    <View style={[styles.frame, { backgroundColor: t.bg }]}>
      <StatusBar style={t.statusBar} />
      <Navigator screens={screens} initial="Onboarding" tabs={TABS} renderTabBar={(a) => <TabBar active={a as 'Home' | 'Aset' | 'Riwayat' | 'Profil'} />} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  if (!fontsLoaded) {
    return (
      <View style={[styles.frame, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.purple} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ToastProvider>
          <View style={styles.outer}>
            <Shell />
          </View>
        </ToastProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  // di web: tampil sebagai bingkai ponsel di tengah; di perangkat: penuh layar
  outer: { flex: 1, backgroundColor: Platform.OS === 'web' ? '#1a1a1f' : '#fff', alignItems: 'center' },
  frame: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 430 : undefined, backgroundColor: '#fff', overflow: 'hidden' },
});
