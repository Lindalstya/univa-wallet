import React, { useEffect, useState } from 'react';
import { Animated, Easing, ImageSourcePropType, Platform } from 'react-native';
import { useReduceMotion } from '../hooks';

export type Depth = 'far' | 'mid';

// Dua lapis kedalaman: jauh = lebih kecil, pudar, naik-turun lebih sedikit dan lebih lambat.
const DEPTH: Record<Depth, { scale: number; opacity: number; amp: number; period: number }> = {
  far: { scale: 0.7, opacity: 0.75, amp: 5, period: 3600 },
  mid: { scale: 1, opacity: 1, amp: 8, period: 2800 },
};

type Props = {
  source: ImageSourcePropType;
  /** ukuran dasar (px) */
  size: [number, number];
  depth: Depth;
  /** posisi kiri-atas gambar (relatif ke adegan) — koin tetap di sini, tidak berpindah */
  pos: { x: number; y: number };
  /** jeda awal (ms) supaya koin tidak naik-turun serempak */
  delay?: number;
};

/**
 * Koin melayang: hanya naik-turun pelan di tempatnya (transform, native driver).
 * Sengaja tanpa putaran 3D, blur, atau lintasan: gambar koin datar, dan gerakan banyak
 * membuat komposisi berantakan serta berat di HP.
 */
export function Floater({ source, size, depth, pos, delay = 0 }: Props) {
  const d = DEPTH[depth];
  const reduce = useReduceMotion();
  const v = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reduce) {
      v.setValue(0.5);
      return;
    }
    const nd = Platform.OS !== 'web';
    // periode sedikit berbeda per koin (dari delay) supaya tidak pernah sejajar
    const dur = d.period + (delay % 700);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(v, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
      ]),
    );
    const id = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(id);
      loop.stop();
    };
  }, [reduce]);

  return (
    <Animated.Image
      source={source}
      resizeMode="contain"
      style={{
        position: 'absolute',
        left: pos.x,
        top: pos.y,
        width: size[0] * d.scale,
        height: size[1] * d.scale,
        opacity: d.opacity,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [d.amp / 2, -d.amp / 2] }) }],
      }}
    />
  );
}

