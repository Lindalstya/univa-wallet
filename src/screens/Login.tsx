import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion } from '../hooks';
import { colors, fonts } from '../theme';
import { BackIcon, Button, ShieldCheck } from '../ui';

/** S2 — Masuk lebih cepat (Face ID / PIN) */
export function Login({ onBack, onFaceId, onPin }: { onBack: () => void; onFaceId: () => void; onPin: () => void }) {
  const insets = useSafeAreaInsets();
  const pulse = useState(() => new Animated.Value(0))[0];
  const orbit = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();

  useEffect(() => {
    if (reduce) return;
    const nd = Platform.OS !== 'web';
    const p = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(pulse, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
      ]),
    );
    const o = Animated.loop(Animated.timing(orbit, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: nd }));
    p.start();
    o.start();
    return () => {
      p.stop();
      o.stop();
    };
  }, [reduce]);

  const spin = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Kembali">
        <BackIcon />
      </Pressable>

      <View style={styles.center}>
        <View style={styles.art}>
          {/* titik kecil mengorbit cincin luar */}
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin }] }]} pointerEvents="none">
            <View style={[styles.orbitDot, { backgroundColor: colors.purple, left: 0, top: 0 }]} />
            <View style={[styles.orbitDot, { backgroundColor: colors.teal, right: 0, bottom: 0, width: 24, height: 24, borderRadius: 12 }]} />
          </Animated.View>
          <View style={styles.ring} />
          <Animated.View
            style={[
              styles.inner,
              { transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] },
            ]}
          >
            <ShieldCheck size={50} />
          </Animated.View>
        </View>

        <Text style={styles.title}>Masuk lebih cepat</Text>
        <Text style={styles.body}>Pakai Face ID atau PIN untuk membuka{'\n'}UNIVA Wallet dengan aman.</Text>
      </View>

      <Button variant="black" label="Pakai Face ID" onPress={onFaceId} />
      <Button variant="soft" label="Buat PIN" onPress={onPin} style={{ marginTop: 16 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  art: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: colors.chip },
  inner: { width: 130, height: 130, borderRadius: 65, backgroundColor: '#DFC1EC', alignItems: 'center', justifyContent: 'center' },
  orbitDot: { position: 'absolute', width: 18, height: 18, borderRadius: 9 },
  title: { fontFamily: fonts.bold, fontSize: 32, color: colors.text, marginTop: 56, letterSpacing: -0.4 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.textMuted, textAlign: 'center', marginTop: 12 },
});

