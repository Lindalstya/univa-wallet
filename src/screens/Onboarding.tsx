import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { HERO_H, HERO_W, HeroCards, HeroGlobe, HeroWallet } from '../hero/Heroes';

const SLIDES = [
  {
    key: 'a',
    title: 'Satu dompet untuk\nsemua dana',
    body: 'Pantau saldo bank, e-wallet, dan kripto dalam satu aplikasi.',
    cta: 'Lanjut',
    Hero: HeroGlobe,
  },
  {
    key: 'b',
    title: 'Bayar QRIS pakai\nkripto, tanpa ribet',
    body: 'Pilih sumber dana, aplikasi mengonversi ke rupiah lewat mitra berlisensi.',
    cta: 'Lanjut',
    Hero: HeroWallet,
  },
  {
    key: 'c',
    title: 'Biaya dan kurs jelas\nsebelum bayar',
    body: 'Kamu selalu lihat estimasi, biaya, dan kurs sebelum menyetujui transaksi.',
    cta: 'Mulai',
    Hero: HeroCards,
  },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  // ukur kontainer (bukan jendela) supaya benar juga saat tampil di bingkai ponsel pada web
  const win = useWindowDimensions();
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const width = box?.w ?? win.width;
  const height = box?.h ?? win.height;
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<any>(null);
  const scrollX = useState(() => new Animated.Value(0))[0];
  const [index, setIndex] = useState(0);

  // adegan didesain 390x540; skalakan ke lebar layar, tapi jangan sampai menabrak teks di layar pendek
  const textBlock = 300 + insets.bottom;
  const s = Math.min(width / HERO_W, (height - textBlock) / HERO_H);
  const heroH = HERO_H * s;

  const go = (i: number) => {
    scrollRef.current?.scrollTo({ x: i * width, animated: true });
    setIndex(i);
  };
  const next = () => (index < SLIDES.length - 1 ? go(index + 1) : onDone());

  return (
    <View
      style={styles.root}
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        if (!box || box.w !== w || box.h !== h) setBox({ w, h });
      }}
    >
      <LinearGradient colors={['#0A0A0F', '#0E0A18', colors.darkPurple]} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />

      {box && (
      <Animated.ScrollView
        ref={scrollRef as any}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {SLIDES.map((sl, i) => {
          // hanya animasikan slide aktif dan tetangganya (hemat baterai)
          const live = Math.abs(i - index) <= 1;
          return (
            <View key={sl.key} style={{ width, height }}>
              <View style={{ marginTop: insets.top + 8, height: heroH, alignItems: 'center', overflow: 'hidden' }}>
                {live && (
                  <View style={{ width: HERO_W, height: HERO_H, transform: [{ scale: s }], marginTop: (heroH - HERO_H) / 2 }}>
                    <sl.Hero />
                  </View>
                )}
              </View>
              <View style={styles.textBlock}>
                <Text style={styles.title}>{sl.title}</Text>
                <Text style={styles.body}>{sl.body}</Text>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>
      )}

      {/* Lewati */}
      {index < SLIDES.length - 1 && (
        <Pressable onPress={onDone} hitSlop={12} style={[styles.skip, { top: insets.top + 14 }]} accessibilityRole="button">
          <Text style={styles.skipText}>Lewati</Text>
        </Pressable>
      )}

      {/* dots + tombol */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]} pointerEvents="box-none">
        <View style={styles.dots}>
          {SLIDES.map((_, i) => {
            const input = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: scrollX.interpolate({ inputRange: input, outputRange: [6, 24, 6], extrapolate: 'clamp' }),
                    opacity: scrollX.interpolate({ inputRange: input, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' }),
                  },
                ]}
              />
            );
          })}
        </View>
        <Pressable onPress={next} style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]} accessibilityRole="button">
          <Text style={styles.ctaText}>{SLIDES[index].cta}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  textBlock: { paddingHorizontal: 24, marginTop: 8, alignItems: 'center' },
  title: { color: '#fff', fontFamily: fonts.bold, fontSize: 30, lineHeight: 38, textAlign: 'center', letterSpacing: -0.4 },
  body: { color: '#A39CB0', fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, textAlign: 'center', marginTop: 12 },
  skip: { position: 'absolute', right: 24, padding: 4 },
  skipText: { color: '#fff', fontFamily: fonts.medium, fontSize: 16 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 28, height: 8 },
  dot: { height: 6, borderRadius: 3, backgroundColor: '#fff' },
  cta: { height: 56, borderRadius: 28, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#fff', fontFamily: fonts.semibold, fontSize: 17 },
});

