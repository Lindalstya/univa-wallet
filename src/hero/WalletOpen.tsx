import React, { useEffect, useState } from 'react';
import { Animated, Easing, ImageSourcePropType, Platform, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { useReduceMotion } from '../hooks';

/** Satu siklus: tutup terbuka -> koin keluar -> melayang -> koin masuk -> tutup menutup (ms). */
const CYCLE_MS = 7500;

// geometri dompet (koordinat adegan 390x540)
const W_LEFT = 70;
const W_TOP = 315;
const W_W = 250;
const W_H = 150;
const MOUTH_X = W_LEFT + W_W / 2; // koin keluar dari tengah mulut dompet
const MOUTH_Y = W_TOP + 20;

export type WalletCoin = {
  source: ImageSourcePropType;
  size: [number, number];
  /** pusat koin saat sudah keluar */
  cx: number;
  cy: number;
  /** skala saat keluar (koin jauh lebih kecil) */
  scale?: number;
};

/** Koin: muncul dari mulut dompet dengan lengkung + sedikit overshoot, melayang, lalu masuk lagi. */
function Coin({ coin, t, i }: { coin: WalletCoin; t: Animated.Value; i: number }) {
  const bob = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return;
    const nd = Platform.OS !== 'web';
    const dur = 2300 + i * 260;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(bob, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, bob, i]);

  const [w, h] = coin.size;
  const end = coin.scale ?? 1;
  const s = 0.1 + i * 0.045; // mulai keluar (berurutan)
  const riseEnd = s + 0.14;
  const pop = s + 0.1; // titik overshoot
  const e = 0.82 + i * 0.015; // mulai masuk lagi
  const sinkEnd = e + 0.09;

  const input = [0, s, pop, riseEnd, e, sinkEnd, 1];
  const baseX = coin.cx - w / 2;
  const baseY = coin.cy - h * 0.42;
  // posisi relatif terhadap posisi akhir: mulai dari mulut dompet (di dalam), lengkung ke luar
  const inX = (MOUTH_X - coin.cx) * 0.6;
  const inY = MOUTH_Y + 40 - coin.cy;

  return (
    <Animated.Image
      source={coin.source}
      resizeMode="contain"
      style={{
        position: 'absolute',
        left: baseX,
        top: baseY,
        width: w,
        height: h,
        opacity: t.interpolate({
          inputRange: [0, s, s + 0.025, e, sinkEnd - 0.03, sinkEnd, 1],
          outputRange: [0, 0, 1, 1, 1, 0, 0],
        }),
        transform: [
          { translateX: t.interpolate({ inputRange: input, outputRange: [inX, inX, inX * 0.1, 0, 0, inX, inX] }) },
          { translateY: t.interpolate({ inputRange: input, outputRange: [inY, inY, -16, 0, 0, inY, inY] }) },
          { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [3, -3] }) },
          { rotate: t.interpolate({ inputRange: input, outputRange: ['-14deg', '-14deg', '5deg', '0deg', '0deg', '10deg', '10deg'] }) },
          { scale: t.interpolate({ inputRange: input, outputRange: [0.5 * end, 0.5 * end, 1.08 * end, end, end, 0.5 * end, 0.5 * end] }) },
        ],
      }}
    />
  );
}

/**
 * Dompet yang membuka: tutup (lid) terangkat ke belakang, cahaya ungu menyala di mulut dompet,
 * koin keluar satu per satu dan melayang, lalu masuk lagi dan tutup menutup. Loop mulus.
 * Semua properti: transform + opacity dari satu timeline `t` (native driver).
 */
export function WalletOpen({ coins }: { coins: WalletCoin[] }) {
  const t = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) {
      t.setValue(0.5); // adegan diam dalam keadaan terbuka
      return;
    }
    const loop = Animated.loop(
      Animated.timing(t, { toValue: 1, duration: CYCLE_MS, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, t]);

  const open = [0, 0.04, 0.16, 0.86, 0.97, 1];
  const lidRot = t.interpolate({ inputRange: open, outputRange: ['0deg', '0deg', '-150deg', '-150deg', '0deg', '0deg'] });
  const glow = t.interpolate({ inputRange: open, outputRange: [0, 0, 1, 1, 0, 0] });
  // dompet sedikit "kaget" saat tutup terbuka
  const squash = t.interpolate({ inputRange: [0, 0.04, 0.08, 0.13, 1], outputRange: [1, 1, 0.97, 1, 1] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* cahaya di mulut dompet */}
      <Animated.View style={{ position: 'absolute', left: W_LEFT - 20, top: W_TOP - 50, opacity: glow }}>
        <Svg width={W_W + 40} height={110}>
          <Defs>
            <RadialGradient id="mouth" cx="50%" cy="60%" rx="50%" ry="50%">
              <Stop offset="0" stopColor="#B44BDB" stopOpacity={0.85} />
              <Stop offset="1" stopColor="#8B0FB5" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={(W_W + 40) / 2} cy={66} rx={(W_W + 40) / 2} ry={44} fill="url(#mouth)" />
        </Svg>
      </Animated.View>

      {/* tutup dompet: engsel di tepi atas, terangkat ke belakang (digambar di belakang koin) */}
      <Animated.View
        style={{
          position: 'absolute',
          left: W_LEFT,
          top: W_TOP,
          width: W_W,
          height: 70,
          transformOrigin: 'top',
          transform: [{ perspective: 700 }, { rotateX: lidRot }],
        }}
      >
        <LinearGradient colors={['#8D8D99', '#7A7A86']} style={styles.lid} />
      </Animated.View>

      {coins.map((c, i) => (
        <Coin key={i} coin={c} t={t} i={i} />
      ))}

      {/* badan dompet di depan koin */}
      <Animated.View style={{ position: 'absolute', left: W_LEFT, top: W_TOP, transform: [{ scaleY: squash }] }}>
        <View style={styles.shadow} />
        <LinearGradient colors={['#7A7A86', '#5D5D68']} style={styles.body}>
          <View style={styles.shine} />
          <View style={styles.clasp} />
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { width: W_W, height: W_H, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  shadow: { position: 'absolute', left: 0, top: 8, width: W_W, height: W_H, borderRadius: 30, backgroundColor: '#3A3A42' },
  shine: { position: 'absolute', left: 0, right: 0, top: 0, height: 10, backgroundColor: 'rgba(255,255,255,0.18)' },
  clasp: {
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
  lid: { flex: 1, borderTopLeftRadius: 30, borderTopRightRadius: 30, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
});
