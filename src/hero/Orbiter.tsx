import React, { useEffect, useState } from 'react';
import { Animated, Easing, ImageSourcePropType, Platform } from 'react-native';
import { useReduceMotion } from '../hooks';

/** Satu putaran penuh mengelilingi globe (ms). Pelan supaya tenang di HP. */
export const ORBIT_MS = 22000;

/** Master clock 0→1 yang berulang mulus; dibagi ke semua koin supaya fasenya terkunci. */
export function useOrbitClock(): Animated.Value {
  const clock = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) {
      clock.setValue(0.1);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: ORBIT_MS,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, clock]);
  return clock;
}

type Props = {
  source: ImageSourcePropType;
  /** ukuran dasar gambar (px) */
  size: [number, number];
  clock: Animated.Value;
  /** 0..1, posisi awal koin di lintasan */
  phase: number;
  /** pusat lintasan (koordinat adegan) */
  cx: number;
  cy: number;
  /** jari-jari lintasan: mendatar & menegak, lalu dimiringkan rotDeg */
  ax: number;
  by: number;
  rotDeg: number;
  /** pengali ukuran (koin jauh lebih kecil) */
  mul?: number;
  /**
   * 'front' = separuh lintasan yang dekat penonton (digambar DI ATAS globe),
   * 'back'  = separuh yang jauh (digambar DI BAWAH globe, lebih kecil dan pudar).
   * Pasang kedua lapis untuk satu koin; yang aktif bergantian saat koin lewat sisi globe.
   */
  layer: 'front' | 'back';
};

const N = 48; // jumlah keyframe per putaran; cukup halus untuk interpolasi linear

/**
 * Koin yang mengitari globe dalam elips miring. Posisi, skala, dan opasitas semuanya dari satu
 * nilai `clock` (transform + opacity saja, native driver), jadi tidak ada setState per frame.
 */
export function Orbiter({ source, size, clock, phase, cx, cy, ax, by, rotDeg, mul = 1, layer }: Props) {
  const [w, h] = size;
  const phi = (rotDeg * Math.PI) / 180;
  const keys: number[] = [];
  const xs: number[] = [];
  const ys: number[] = [];
  const sc: number[] = [];
  const op: number[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const th = 2 * Math.PI * (k + phase);
    const u = ax * Math.cos(th);
    const v = by * Math.sin(th);
    const z = Math.sin(th); // >0 dekat penonton
    keys.push(k);
    xs.push(cx + u * Math.cos(phi) - v * Math.sin(phi) - w / 2);
    ys.push(cy + u * Math.sin(phi) + v * Math.cos(phi) - h * 0.42);
    sc.push((0.9 + 0.28 * z) * mul);
    const front = z >= 0 ? 1 : 0;
    op.push(layer === 'front' ? front : (1 - front) * 0.8);
  }
  return (
    <Animated.Image
      source={source}
      resizeMode="contain"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: w,
        height: h,
        opacity: clock.interpolate({ inputRange: keys, outputRange: op }),
        transform: [
          { translateX: clock.interpolate({ inputRange: keys, outputRange: xs }) },
          { translateY: clock.interpolate({ inputRange: keys, outputRange: ys }) },
          { scale: clock.interpolate({ inputRange: keys, outputRange: sc }) },
        ],
      }}
    />
  );
}
