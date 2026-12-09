import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, useTheme } from './theme';
import { BackspaceIcon } from './ui';

const nd = Platform.OS !== 'web';
export type PinStatus = 'idle' | 'error' | 'ok';

/** Efek goyang horizontal; panggil `run()` saat input salah. */
export function useShake(): [Animated.Value, () => void] {
  const v = useState(() => new Animated.Value(0))[0];
  const run = () => {
    v.setValue(0);
    Animated.sequence([10, -10, 8, -8, 4, 0].map((x) => Animated.timing(v, { toValue: x, duration: 55, easing: Easing.linear, useNativeDriver: nd }))).start();
  };
  return [v, run];
}

/** Keyboard fisik (hanya web) untuk uji cepat. */
export function useKeyboardDigits(onDigit: (d: string) => void, onDelete: () => void, enabled = true) {
  useEffect(() => {
    if (Platform.OS !== 'web' || !enabled) return;
    const h = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      if (/^[0-9]$/.test(e.key)) onDigit(e.key);
      else if (e.key === 'Backspace') onDelete();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
}

function PinDot({ filled, status }: { filled: boolean; status: PinStatus }) {
  const t = useTheme();
  const pop = useState(() => new Animated.Value(filled ? 1 : 0))[0];
  useEffect(() => {
    Animated.spring(pop, { toValue: filled ? 1 : 0, friction: 5, tension: 220, useNativeDriver: nd }).start();
  }, [filled, pop]);
  const fill = status === 'error' ? t.red : status === 'ok' ? t.green : t.primary;
  return (
    <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: filled ? fill : t.muted }}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 7, backgroundColor: fill, transform: [{ scale: pop }], opacity: pop }]} />
    </View>
  );
}

export function PinDots({ length = 6, count, status = 'idle', shake }: { length?: number; count: number; status?: PinStatus; shake?: Animated.Value }) {
  return (
    <View style={{ alignItems: 'center' }} accessibilityLabel={`${count} dari ${length} digit terisi`}>
      <Animated.View style={{ flexDirection: 'row', gap: 14, transform: [{ translateX: shake ?? 0 }] }}>
        {Array.from({ length }).map((_, i) => (
          <PinDot key={i} filled={i < count} status={status} />
        ))}
      </Animated.View>
    </View>
  );
}

/** Kotak kode OTP (mis. 6 digit). Kotak berikutnya diberi bingkai ungu. */
export function OtpBoxes({ value, length = 6, status = 'idle', shake }: { value: string; length?: number; status?: PinStatus; shake?: Animated.Value }) {
  const t = useTheme();
  return (
    <Animated.View style={{ flexDirection: 'row', gap: 10, justifyContent: 'space-between', transform: [{ translateX: shake ?? 0 }] }}>
      {Array.from({ length }).map((_, i) => {
        const active = i === value.length && status === 'idle';
        return (
          <View
            key={i}
            style={{
              flex: 1,
              height: 58,
              borderRadius: 14,
              backgroundColor: t.card,
              borderWidth: active || status === 'error' ? 2 : 1,
              borderColor: status === 'error' ? t.red : active ? t.primary : t.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: fonts.semibold, fontSize: 24, color: t.text }}>{value[i] ?? ''}</Text>
          </View>
        );
      })}
    </Animated.View>
  );
}

export function Keypad({ onDigit, onDelete }: { onDigit: (d: string) => void; onDelete: () => void }) {
  const t = useTheme();
  const key = (label: string) => (
    <Pressable
      key={label}
      onPress={() => onDigit(label)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.key, { backgroundColor: pressed ? t.border : t.chip }, pressed && { transform: [{ scale: 0.96 }] }]}
    >
      <Text style={{ fontFamily: fonts.semibold, fontSize: 26, color: t.text }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ alignSelf: 'center', gap: 8 }}>
      {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']].map((r) => (
        <View key={r[0]} style={styles.row}>
          {r.map(key)}
        </View>
      ))}
      <View style={styles.row}>
        <View style={styles.spacer} />
        {key('0')}
        <Pressable onPress={onDelete} accessibilityRole="button" accessibilityLabel="Hapus digit" style={[styles.spacer, { alignItems: 'center', justifyContent: 'center' }]}>
          <BackspaceIcon color={t.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  key: { width: 104, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 104, height: 56 },
});
