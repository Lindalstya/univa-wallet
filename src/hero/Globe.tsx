import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { useReduceMotion } from '../hooks';

// Dibangun ulang dari globe-latar.svg (Figma). Sistem koordinat asli: viewBox "-160 10 400 400".
const VB = 400;
const LAND_SHIFT = 340; // jarak salinan daratan; lebar daratan asli sekitar 335
const LAND_ROT_MS = 26000;

const LAND = [
  'M-128 73.5C-96.5 42 -54.5 23.1 -12.5 31.5C10.6 35.7 8.49998 56.7 33.7 58.8C65.2 60.9 75.7 37.8 107.2 44.1C138.7 50.4 170.2 75.6 180.7 102.9C187 119.7 170.2 126 155.5 121.8C136.6 116.55 128.2 134.4 113.5 136.5C96.7 138.6 92.5 119.7 75.7 123.9C61 128.1 69.4 151.2 50.5 155.4C29.5 159.6 19 136.5 -2.00002 144.9C-20.9 153.3 -8.30002 180.6 -29.3 186.9C-52.4 193.2 -71.3 172.2 -90.2 180.6C-109.1 189 -104.9 218.4 -125.9 220.5C-149 222.6 -153.2 189 -153.2 163.8C-153.2 132.3 -142.7 98.7 -128 73.5Z',
  'M50.5 157.5C69.4 149.1 92.5 155.4 98.8 172.2C105.1 189 92.5 199.5 96.7 216.3C100.9 235.2 121.9 241.5 117.7 262.5C113.5 285.6 86.2 294 71.5 281.4C56.8 268.8 65.2 245.7 50.5 233.1C35.8 220.5 31.6 203.7 40 186.9C42.1 172.2 40 163.8 50.5 157.5Z',
];
const LAND_OUTLINES = [
  'M-44 315C-23 304.5 8.49998 306.6 29.5 321.3C46.3 333.9 37.9 352.8 16.9 354.9C-6.20002 357 -14.6 369.6 -35.6 367.5C-58.7 365.4 -71.3 346.5 -60.8 329.7C-56.6 321.3 -50.3 317.1 -44 315Z',
  'M113.5 294C128.2 287.7 147.1 294 151.3 306.6C155.5 321.3 140.8 333.9 126.1 331.8C109.3 329.7 98.8 306.6 113.5 294Z',
];
const GRID = [
  'M114.168 170.564C165.894 267.848 174.621 364.368 133.66 386.148C92.6979 407.928 17.5592 346.719 -34.1676 249.436C-85.8944 152.152 -94.6212 55.6316 -53.6596 33.852C-12.698 12.0723 62.4408 73.2805 114.168 170.564Z',
  'M179.064 136.058C230.791 233.342 210.463 345.311 133.66 386.148C56.8565 426.985 -47.3375 381.226 -99.0643 283.942C-150.791 186.658 -130.463 74.6889 -53.6596 33.852C23.1435 -6.98495 127.337 38.7744 179.064 136.058Z',
  'M216.148 116.34C235.205 152.182 171.79 223.17 74.5061 274.897C-22.7777 326.623 -117.091 339.501 -136.148 303.66C-155.205 267.818 -91.79 196.83 5.49383 145.103C102.778 93.3766 197.091 80.499 216.148 116.34Z',
  'M216.148 116.34C254.262 188.023 206.296 288.067 109.012 339.793C11.7284 391.52 -98.0336 375.342 -136.148 303.66C-174.263 231.977 -126.296 131.933 -29.0123 80.2067C68.2715 28.4799 178.034 44.6576 216.148 116.34Z',
];
const SPHERE = 'M40 409.5C150.181 409.5 239.5 320.181 239.5 210C239.5 99.8192 150.181 10.5 40 10.5C-70.1808 10.5 -159.5 99.8192 -159.5 210C-159.5 320.181 -70.1808 409.5 40 409.5Z';

type Props = { size: number };

/**
 * Globe gelap dengan daratan ungu yang bergeser pelan (loop mulus) dan titik simpul berdenyut.
 * Tiga lapis: bola -> daratan (animasi) -> grid teal.
 */
export function Globe({ size }: Props) {
  const k = size / VB;
  const reduce = useReduceMotion();
  const land = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (reduce) {
      land.setValue(0);
      pulse.setValue(1);
      return;
    }
    const nd = Platform.OS !== 'web';
    const a = Animated.loop(
      Animated.timing(land, { toValue: 1, duration: LAND_ROT_MS, easing: Easing.linear, useNativeDriver: nd }),
    );
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(pulse, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
      ]),
    );
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [reduce]);

  const landX = land.interpolate({ inputRange: [0, 1], outputRange: [0, -LAND_SHIFT * k] });
  const glow = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  const landPaths = (dx: number) => (
    <G transform={`translate(${dx} 0)`}>
      {LAND.map((d, i) => (
        <Path key={`l${i}`} d={d} fill="url(#landGrad)" />
      ))}
      {LAND_OUTLINES.map((d, i) => (
        <Path key={`o${i}`} d={d} stroke="#C61BFF" strokeWidth={2} fill="none" />
      ))}
    </G>
  );

  return (
    <View style={{ width: size, height: size }}>
      {/* lapis 1: bola */}
      <Svg width={size} height={size} viewBox={`-160 10 ${VB} ${VB}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="sphere" cx={-19.85} cy={130.2} r={359.1} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#26232F" />
            <Stop offset="1" stopColor="#141219" />
          </RadialGradient>
        </Defs>
        <Path d={SPHERE} fill="url(#sphere)" />
      </Svg>

      {/* lapis 2: daratan, digeser di dalam clip lingkaran */}
      <View style={[StyleSheet.absoluteFill, { borderRadius: size / 2, overflow: 'hidden' }]}>
        <Animated.View style={{ width: size * 2.2, height: size, transform: [{ translateX: landX }] }}>
          <Svg width={size * 2.2} height={size} viewBox={`-160 10 ${VB * 2.2} ${VB}`}>
            <Defs>
              <LinearGradient id="landGrad" x1={-153} y1={30} x2={-73} y2={262} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#CF3DFF" />
                <Stop offset="1" stopColor="#C61BFF" />
              </LinearGradient>
            </Defs>
            {landPaths(0)}
            {landPaths(LAND_SHIFT)}
          </Svg>
        </Animated.View>
      </View>

      {/* lapis 3: grid + outline */}
      <Svg width={size} height={size} viewBox={`-160 10 ${VB} ${VB}`} style={StyleSheet.absoluteFill} pointerEvents="none">
        <G opacity={0.9}>
          {GRID.map((d, i) => (
            <Path key={i} d={d} stroke="#4ADECA" strokeWidth={2} fill="none" />
          ))}
        </G>
        <Path d={SPHERE} stroke="#4ADECA" strokeWidth={2} fill="none" />
      </Svg>

      {/* titik simpul yang menyala */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: (105.1 + 160) * k - 14 * k,
          top: (102.9 - 10) * k - 14 * k,
          width: 28 * k,
          height: 28 * k,
          borderRadius: 14 * k,
          backgroundColor: 'rgba(94,242,222,0.45)',
          opacity: glow,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: 6.3 * k, height: 6.3 * k, borderRadius: 3.2 * k, backgroundColor: '#C8FFF8' }} />
      </Animated.View>
    </View>
  );
}

