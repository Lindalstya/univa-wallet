import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { colors, fonts } from './theme';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'outline' | 'soft' | 'black';
  icon?: React.ReactNode;
  style?: ViewStyle;
}) {
  const v = btn[variant];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.btn, v.box, pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] }, style]}
    >
      {icon}
      <Text style={[styles.btnText, v.text]}>{label}</Text>
    </Pressable>
  );
}

const btn = {
  primary: { box: { backgroundColor: colors.purple }, text: { color: '#fff' } },
  outline: { box: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border }, text: { color: colors.text } },
  soft: { box: { backgroundColor: colors.chip }, text: { color: colors.text } },
  black: { box: { backgroundColor: colors.text }, text: { color: '#fff' } },
};

/** Logo globe + cincin teal (logo-univa-globe.svg) */
export function LogoGlobe({ size = 140 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 219) / 220} viewBox="0 0 220 219" fill="none">
      <Defs>
        <RadialGradient id="lg" cx={0} cy={0} r={1} gradientUnits="userSpaceOnUse" gradientTransform="translate(90.2 83.22) scale(112.2 111.69)">
          <Stop offset="0" stopColor="#B44BDB" />
          <Stop offset="1" stopColor="#6A0A8C" />
        </RadialGradient>
        <ClipPath id="lc">
          <Circle cx={110} cy={109.5} r={66} />
        </ClipPath>
      </Defs>
      <Path
        d="M24.2 133.59C25.9311 126.655 35.0229 118.22 49.8294 109.813C64.636 101.407 84.1784 93.5836 104.919 87.7604C125.659 81.9371 146.226 78.4987 162.897 78.0675C179.568 77.6364 191.24 80.2411 195.8 85.41"
        stroke="#2DD4BF"
        strokeOpacity={0.45}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Circle cx={110} cy={109.5} r={66} fill="url(#lg)" />
      <G clipPath="url(#lc)">
        <Path d="M138.6 109.5C138.6 145.785 125.795 175.2 110 175.2C94.2047 175.2 81.4 145.785 81.4 109.5C81.4 73.2149 94.2047 43.8 110 43.8C125.795 43.8 138.6 73.2149 138.6 109.5Z" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
        <Path d="M44 109.5H176" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
      </G>
      <Path
        d="M24.2 133.59C28.7602 138.759 40.4322 141.364 57.1028 140.932C73.7735 140.501 94.3408 137.063 115.081 131.24C135.821 125.416 155.364 117.593 170.17 109.187C184.977 100.78 194.069 92.3454 195.8 85.41"
        stroke="#2DD4BF"
        strokeWidth={10}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function GoogleG({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

export function MailIcon({ size = 22, color = colors.text }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <Path d="M3.5 6.5 12 13l8.5-6.5" />
    </Svg>
  );
}

export function BackIcon({ size = 24, color = colors.text }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-7 7 7 7" />
    </Svg>
  );
}

export function BackspaceIcon({ size = 26, color = colors.text }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 2h15a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H9L2 12 9 2z" />
      <Path d="M13.5 8.5l7 7M20.5 8.5l-7 7" />
    </Svg>
  );
}

export function ShieldCheck({ size = 56, color = colors.text }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 56 62" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M28 3 5 11v20c0 14 10 24 23 28 13-4 23-14 23-28V11L28 3z" />
      <Path d="M18 31l7 7 13-14" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  btn: { height: 56, borderRadius: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 20 },
  btnText: { fontFamily: fonts.semibold, fontSize: 17 },
});
