import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleProp, ViewStyle } from 'react-native';
import { useReduceMotion } from '../hooks';

type Props = {
  children: React.ReactNode;
  /** naik-turun (px) */
  amplitude?: number;
  /** ayunan rotasi (derajat) di sekitar rotasi dasar */
  sway?: number;
  baseRotate?: number;
  periodMs?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

/** Pembungkus yang membuat elemen (kartu, dompet) melayang naik-turun & berayun pelan. */
export function Bob({ children, amplitude = 8, sway = 2, baseRotate = 0, periodMs = 2600, delay = 0, style }: Props) {
  const v = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return;
    const nd = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: periodMs, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(v, { toValue: 0, duration: periodMs, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
      ]),
    );
    const id = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(id);
      loop.stop();
    };
  }, [reduce]);
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [amplitude / 2, -amplitude / 2] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${baseRotate - sway}deg`, `${baseRotate + sway}deg`] }) },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

