import React from 'react';
import { ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts } from '../theme';
import { Bob } from './Bob';
import { Floater } from './Floater';
import { Globe } from './Globe';
import { Orbiter, useOrbitClock } from './Orbiter';
import { Sparkle } from './Sparkle';
import { WalletOpen } from './WalletOpen';

export const HERO_W = 390;
export const HERO_H = 540;

const COIN = {
  btc: require('../../assets/koin/koin-btc.png'),
  eth: require('../../assets/koin/koin-eth.png'),
  usdt: require('../../assets/koin/koin-teal.png'),
  card: require('../../assets/koin/koin-dark.png'),
};
// ukuran 1x (PNG 3x dibagi 3)
const SZ = {
  btc: [168, 191] as [number, number],
  eth: [128, 146] as [number, number],
  usdt: [136, 155] as [number, number],
  card: [116, 131] as [number, number],
};

/** top-left gambar dari titik pusat koin (pusat koin sekitar 42% dari atas gambar, sisanya bayangan) */
const at = (cx: number, cy: number, [w, h]: [number, number], k = 1) => ({
  x: cx - (w * k) / 2,
  y: cy - h * k * 0.42,
});

// lintasan orbit koin mengelilingi globe (pusat globe di adegan = (40, 325), jari-jari 200)
const ORBIT = { cx: 90, cy: 325, ax: 215, by: 150, rotDeg: -18 };

/** S1a — globe berputar, koin mengorbit: separuh lintasan di belakang globe, separuh di depannya */
export function HeroGlobe() {
  const clock = useOrbitClock();
  // [sumber, ukuran, fase di lintasan, pengali ukuran]
  const coins: [ImageSourcePropType, [number, number], number, number][] = [
    [COIN.btc, SZ.btc, 0.0, 0.9],
    [COIN.usdt, SZ.usdt, 0.25, 0.85],
    [COIN.eth, SZ.eth, 0.5, 0.7],
    [COIN.card, SZ.card, 0.75, 0.9],
  ];
  const layer = (l: 'front' | 'back') =>
    coins.map(([src, size, phase, mul], i) => (
      <Orbiter key={`${l}${i}`} source={src} size={size} clock={clock} phase={phase} mul={mul} layer={l} {...ORBIT} />
    ));
  return (
    <View style={styles.scene}>
      {layer('back')}
      <View style={{ position: 'absolute', left: -160, top: 125 }}>
        <Globe size={400} />
      </View>
      {layer('front')}

      <Sparkle x={296} y={170} size={22} color="#2DD4BF" />
      <Sparkle x={96} y={258} size={18} color="#FFFFFF" delay={500} />
      <Sparkle x={38} y={252} size={16} color="#2DD4BF" delay={900} />
    </View>
  );
}

/** S1b — dompet membuka, koin keluar satu per satu, melayang, lalu masuk lagi */
export function HeroWallet() {
  return (
    <View style={styles.scene}>
      <WalletOpen
        coins={[
          { source: COIN.btc, size: SZ.btc, cx: 135, cy: 280, scale: 1.12 },
          { source: COIN.usdt, size: SZ.usdt, cx: 218, cy: 222, scale: 1.14 },
          { source: COIN.card, size: SZ.card, cx: 277, cy: 285, scale: 1.3 },
          { source: COIN.eth, size: SZ.eth, cx: 319, cy: 196, scale: 0.87 },
        ]}
      />
      <Sparkle x={40} y={185} size={22} color="#FFFFFF" />
      <Sparkle x={296} y={425} size={16} color="#2DD4BF" delay={700} />
    </View>
  );
}

/** S1c — dua kartu melayang + koin BTC besar di pojok */
export function HeroCards() {
  const btc = at(340, 150, [152, 173]);
  return (
    <View style={styles.scene}>
      <Bob amplitude={10} sway={1.2} baseRotate={10} periodMs={2800} style={{ left: 50, top: 168 }}>
        <View style={[styles.cardDepth, { backgroundColor: '#4D0868' }]} />
        <LinearGradient colors={['#9A12C4', '#8B0FB5']} style={styles.card}>
          <Text style={styles.cardLabel}>Total saldo</Text>
          <Text style={styles.cardAmount}>Rp 54.254.540</Text>
          <Text style={styles.cardDelta}>
            +Rp 2.342.000{'  '}+2,43%
          </Text>
        </LinearGradient>
      </Bob>

      <Bob amplitude={10} sway={1.2} baseRotate={10} periodMs={3000} delay={700} style={{ left: 85, top: 365 }}>
        <LinearGradient colors={['#2D2D31', '#232327']} style={[styles.card, styles.cardDark]}>
          <Text style={styles.cardLabel}>Total saldo</Text>
          <Text style={styles.cardAmount}>Rp 12.450.000</Text>
          <Text style={styles.cardDelta}>Exp 09/29</Text>
        </LinearGradient>
      </Bob>

      <Floater source={COIN.btc} size={[152, 173]} depth="mid" pos={btc} />

      <Sparkle x={36} y={140} size={22} color="#2DD4BF" />
      <Sparkle x={36} y={455} size={18} color="#FFFFFF" delay={600} />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { width: HERO_W, height: HERO_H },
  wallet: {
    width: 250,
    height: 150,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  walletShadow: {
    position: 'absolute',
    left: 0,
    top: 8,
    width: 250,
    height: 150,
    borderRadius: 30,
    backgroundColor: '#3A3A42',
  },
  walletShine: { position: 'absolute', left: 0, right: 0, top: 0, height: 10, backgroundColor: 'rgba(255,255,255,0.18)' },
  walletClasp: {
    position: 'absolute',
    right: 22,
    top: 65,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#0A0A0F',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  card: { width: 275, height: 170, borderRadius: 26, padding: 22, justifyContent: 'center' },
  cardDark: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  cardDepth: { position: 'absolute', left: 0, top: 10, width: 275, height: 170, borderRadius: 26 },
  cardLabel: { color: 'rgba(255,255,255,0.9)', fontFamily: fonts.regular, fontSize: 14 },
  cardAmount: { color: '#fff', fontFamily: fonts.bold, fontSize: 28, marginTop: 6 },
  cardDelta: { color: 'rgba(255,255,255,0.85)', fontFamily: fonts.regular, fontSize: 13, marginTop: 6 },
});

