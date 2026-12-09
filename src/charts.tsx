import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useTheme } from './theme';

function toPoints(data: number[], w: number, h: number, pad = 4) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  return data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: pad + (1 - (v - min) / span) * (h - pad * 2),
  }));
}

const line = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

/** Garis mini tanpa sumbu (kartu top movers). */
export function Sparkline({ data, color, width = 120, height = 36 }: { data: number[]; color: string; width?: number; height?: number }) {
  const pts = toPoints(data, width, height, 3);
  return (
    <Svg width={width} height={height}>
      <Path d={line(pts)} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Grafik harga penuh lebar dengan garis bantu dan titik di ujung. */
export function PriceChart({ data, color, height = 190 }: { data: number[]; color: string; height?: number }) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const pts = w ? toPoints(data, w, height, 8) : [];
  const last = pts[pts.length - 1];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height }}>
      {w > 0 && (
        <Svg width={w} height={height}>
          {[0.2, 0.5, 0.8].map((f) => (
            <Line key={f} x1={0} x2={w} y1={height * f} y2={height * f} stroke={t.border} strokeWidth={1} />
          ))}
          <Path d={line(pts)} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {last ? <Circle cx={last.x} cy={last.y} r={5} fill={color} stroke={t.bg} strokeWidth={2} /> : null}
        </Svg>
      )}
    </View>
  );
}
