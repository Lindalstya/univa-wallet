import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useReduceMotion } from '../hooks';

type Props = { x: number; y: number; size?: number; color?: string; delay?: number };

/** Bintang kecil 4 sudut yang berkedip (opacity + scale). */
export function Sparkle({ x, y, size = 16, color = '#FFFFFF', delay = 0 }: Props) {
  const v = useState(() => new Animated.Value(0))[0];
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    const nd = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
        Animated.timing(v, { toValue: 0.25, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: nd }),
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
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity: v,
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.1] }) }],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 0C12.8 7 17 11.2 24 12C17 12.8 12.8 17 12 24C11.2 17 7 12.8 0 12C7 11.2 11.2 7 12 0Z" fill={color} />
      </Svg>
    </Animated.View>
  );
}

