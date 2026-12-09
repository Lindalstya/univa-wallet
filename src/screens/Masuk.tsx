import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion } from '../hooks';
import { colors, fonts } from '../theme';
import { Button, GoogleG, LogoGlobe, MailIcon } from '../ui';

/** S1d — Masuk ke UNIVA */
export function Masuk({ onGoogle, onEmail, onCreate }: { onGoogle: () => void; onEmail: () => void; onCreate: () => void }) {
  const insets = useSafeAreaInsets();
  const float = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();

  useEffect(() => {
    if (reduce) return;
    const nd = Platform.OS !== 'web';
    const l = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(float, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
      ]),
    );
    l.start();
    return () => l.stop();
  }, [reduce]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
      <View style={styles.center}>
        <Animated.View style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [4, -6] }) }] }}>
          <LogoGlobe size={190} />
        </Animated.View>
        <Text style={styles.title}>Masuk ke UNIVA</Text>
        <Text style={styles.body}>Satu akun untuk bayar QRIS dari saldo,{'\n'}rekening, atau kripto.</Text>
      </View>

      <View style={styles.actions}>
        <Button variant="outline" label="Lanjutkan dengan Google" icon={<GoogleG size={22} />} onPress={onGoogle} />
        <Button variant="soft" label="Masuk dengan email" icon={<MailIcon />} onPress={onEmail} style={{ marginTop: 14 }} />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>Belum punya akun?</Text>
          <View style={styles.line} />
        </View>

        <Button label="Buat dompet baru" onPress={onCreate} />

        <Text style={styles.legal}>
          Dengan melanjutkan, kamu setuju dengan <Text style={styles.link}>Syarat & Ketentuan</Text> dan{' '}
          <Text style={styles.link}>Kebijakan Privasi</Text> UNIVA.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 32, color: colors.text, marginTop: 28, letterSpacing: -0.4 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.textMuted, textAlign: 'center', marginTop: 12 },
  actions: { paddingBottom: 4 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 14 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { fontFamily: fonts.regular, fontSize: 15, color: colors.textMuted },
  legal: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.textMuted, textAlign: 'center', marginTop: 16 },
  link: { fontFamily: fonts.semibold, color: colors.purple },
});

