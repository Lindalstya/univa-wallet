import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Set ikon garis 24x24 (gaya feather). Satu komponen, banyak nama. */
const P: Record<string, string[]> = {
  home: ['M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V13h6v9'],
  wallet: ['M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v2', 'M3 7.5V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3', 'M21 9h-4a2.5 2.5 0 0 0 0 5h4z'],
  clock: ['M12 6v6l4 2'],
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'],
  scan: ['M3 8V5a2 2 0 0 1 2-2h3', 'M16 3h3a2 2 0 0 1 2 2v3', 'M21 16v3a2 2 0 0 1-2 2h-3', 'M8 21H5a2 2 0 0 1-2-2v-3', 'M7 12h10'],
  bell: ['M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9', 'M13.7 21a2 2 0 0 1-3.4 0'],
  search: ['M21 21l-4.3-4.3'],
  eye: ['M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z'],
  eyeOff: ['M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z', 'M3 3l18 18'],
  plus: ['M12 5v14M5 12h14'],
  cart: ['M6 6h15l-1.5 9h-12z', 'M6 6L5 2H2'],
  swap: ['M17 3l4 4-4 4', 'M21 7H8', 'M7 21l-4-4 4-4', 'M3 17h13'],
  arrowRight: ['M5 12h14M13 6l6 6-6 6'],
  chevronRight: ['M9 5l7 7-7 7'],
  chevronDown: ['M5 9l7 7 7-7'],
  chevronUp: ['M5 15l7-7 7 7'],
  back: ['M15 5l-7 7 7 7'],
  close: ['M6 6l12 12M18 6L6 18'],
  check: ['M5 12.5l5 5 9-10'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  shieldCheck: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M8.5 12l2.5 2.5 4.5-5'],
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  smile: ['M8 14s1.5 2 4 2 4-2 4-2', 'M9 9h.01M15 9h.01'],
  device: ['M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z', 'M11 18h2'],
  bank: ['M3 10l9-6 9 6', 'M5 10v8M9.5 10v8M14.5 10v8M19 10v8', 'M3 21h18'],
  mail: ['M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M3.5 6.5L12 13l8.5-6.5'],
  filter: ['M3 5h18l-7 8v6l-4-2v-4z'],
  copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  headset: ['M4 14v-2a8 8 0 0 1 16 0v2', 'M4 14h3v5H5a1 1 0 0 1-1-1z', 'M20 14h-3v5h2a1 1 0 0 0 1-1z'],
  flash: ['M13 2L4 14h7l-1 8 9-12h-7z'],
  image: ['M4 4h16v16H4z', 'M4 17l5-5 4 4 3-3 4 4'],
  trendUp: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6'],
  alert: ['M12 8v5M12 16h.01'],
  info: ['M12 11v6M12 7.5h.01'],
  gift: ['M3 10h18v4H3z', 'M5 14v7h14v-7', 'M12 10v11', 'M12 10C9 5 6 6 7 8.5S12 10 12 10zm0 0c3-5 6-4 5-1.5S12 10 12 10z'],
  globe: ['M3 12h18', 'M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18'],
  settings: ['M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1'],
  help: ['M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7', 'M12 17h.01'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  star: ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'],
  doc: ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 13h7M9 17h7'],
  megaphone: ['M3 10v4l11 5V5z', 'M14 8c3 1 5 2.5 5 4s-2 3-5 4'],
  camera: ['M3 8h4l2-3h6l2 3h4v12H3z'],
  card: ['M3 6h18v12H3z', 'M3 10h18', 'M7 15h3'],
  idcard: ['M3 5h18v14H3z', 'M6 16c.5-1.5 2-2 3-2s2.5.5 3 2', 'M15 10h3M15 14h3'],
  flashOff: ['M13 2L4 14h7l-1 8 9-12h-7z', 'M3 3l18 18'],
  share: ['M12 3v12', 'M7 8l5-5 5 5', 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
};

// ikon yang butuh lingkaran/elemen ekstra
const CIRCLES: Record<string, [number, number, number][]> = {
  clock: [[12, 12, 10]],
  user: [[12, 7, 4]],
  search: [[11, 11, 8]],
  eye: [[12, 12, 3]],
  cart: [[9, 20, 1.5], [18, 20, 1.5]],
  smile: [[12, 12, 10]],
  alert: [[12, 12, 10]],
  info: [[12, 12, 10]],
  globe: [[12, 12, 9]],
  settings: [[12, 12, 3.5]],
  help: [[12, 12, 10]],
  camera: [[12, 13, 3.5]],
  idcard: [[9, 11, 2]],
  image: [[9, 9, 1.5]],
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 22, color = '#111114', stroke = 2 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {(P[name] ?? []).map((d, i) => (
        <Path key={i} d={d} />
      ))}
      {(CIRCLES[name] ?? []).map(([cx, cy, r], i) => (
        <Circle key={'c' + i} cx={cx} cy={cy} r={r} />
      ))}
    </Svg>
  );
}

/** Ikon terisi kecil (centang di radio, dll). */
export function Dot({ size = 10, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size}>
      <Rect width={size} height={size} rx={size / 2} fill={color} />
    </Svg>
  );
}
