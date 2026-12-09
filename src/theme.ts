import { createContext, useContext } from 'react';

/** Warna merek tetap (dipakai layar yang tidak ikut tema, mis. onboarding gelap). */
export const colors = {
  purple: '#8B0FB5',
  purpleLight: '#B44BDB',
  lavender: '#EFDDF7',
  lavender2: '#F5EAFA',
  bg: '#F7F7F9',
  dark: '#0A0A0F',
  darkPurple: '#1E0B3A',
  text: '#111114',
  textMuted: '#6B6B76',
  green: '#1E9E57',
  red: '#E5484D',
  teal: '#2DD4BF',
  tealSoft: '#4ADECA',
  white: '#FFFFFF',
  chip: '#EFEFF2',
  border: '#E3E3E8',
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export type ThemeName = 'terang' | 'gelap' | 'teal';

export type Palette = {
  name: ThemeName;
  bg: string; // latar layar
  card: string; // kartu / daftar
  text: string;
  muted: string;
  primary: string; // tombol, aksen
  onPrimary: string;
  tint: string; // banner / chip lembut
  tintText: string; // teks di atas tint
  chip: string; // tombol sekunder, keypad
  border: string;
  green: string;
  greenSoft: string;
  red: string;
  redSoft: string;
  statusBar: 'dark' | 'light';
};

export const palettes: Record<ThemeName, Palette> = {
  terang: {
    name: 'terang',
    bg: '#F7F7F9',
    card: '#FFFFFF',
    text: '#111114',
    muted: '#6B6B76',
    primary: '#8B0FB5',
    onPrimary: '#FFFFFF',
    tint: '#F5EAFA',
    tintText: '#3B1A4D',
    chip: '#EFEFF2',
    border: '#E3E3E8',
    green: '#1E9E57',
    greenSoft: '#E3F5EA',
    red: '#E5484D',
    redSoft: '#FDECEC',
    statusBar: 'dark',
  },
  gelap: {
    name: 'gelap',
    bg: '#0E0B14',
    card: '#1A1522',
    text: '#F5F3F8',
    muted: '#A39CB0',
    primary: '#A21FCF',
    onPrimary: '#FFFFFF',
    tint: '#2A1838',
    tintText: '#E8D5F2',
    chip: '#26202F',
    border: '#2E2738',
    green: '#38C77A',
    greenSoft: '#143325',
    red: '#F2666B',
    redSoft: '#3A1A1C',
    statusBar: 'light',
  },
  teal: {
    name: 'teal',
    bg: '#F1FAF9',
    card: '#FFFFFF',
    text: '#0F1F1E',
    muted: '#587270',
    primary: '#0E9F90',
    onPrimary: '#FFFFFF',
    tint: '#DDF6F2',
    tintText: '#0B3B36',
    chip: '#E4F1EF',
    border: '#D3E5E2',
    green: '#1E9E57',
    greenSoft: '#E0F5E8',
    red: '#E5484D',
    redSoft: '#FDECEC',
    statusBar: 'dark',
  },
};

export const ThemeContext = createContext<Palette>(palettes.terang);
export const useTheme = () => useContext(ThemeContext);
