import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, useTheme } from './theme';
import { Icon, IconName } from './icons';
import { useNav } from './nav';

const nd = Platform.OS !== 'web';

/* ───────── teks ───────── */
type Tone = 'text' | 'muted' | 'primary' | 'green' | 'red' | 'onPrimary' | 'white' | 'tintText';
export function Txt({
  children,
  s = 16,
  w = 'regular',
  c = 'text',
  align,
  lines,
  style,
}: {
  children?: React.ReactNode;
  s?: number;
  w?: keyof typeof fonts;
  c?: Tone;
  align?: TextStyle['textAlign'];
  lines?: number;
  style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  const color = c === 'white' ? '#fff' : t[c];
  return (
    <Text numberOfLines={lines} style={[{ fontFamily: fonts[w], fontSize: s, color, textAlign: align, lineHeight: Math.round(s * 1.35) }, style]}>
      {children}
    </Text>
  );
}

/* ───────── layar & header ───────── */
export function Screen({ children, bg, bottomInset = true, style }: { children: React.ReactNode; bg?: string; bottomInset?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: bg ?? t.bg, paddingTop: insets.top, paddingBottom: bottomInset ? Math.max(insets.bottom, 12) : 0 }, style]}>
      {children}
    </View>
  );
}

export function RoundBtn({ icon, onPress, color, bg, label }: { icon: IconName; onPress?: () => void; color?: string; bg?: string; label: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.round, { backgroundColor: bg ?? t.chip }, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={22} color={color ?? t.text} />
    </Pressable>
  );
}

export function Header({ title, onBack, right, noBack, onDark }: { title?: string; onBack?: () => void; right?: React.ReactNode; noBack?: boolean; onDark?: boolean }) {
  const nav = useNav();
  const t = useTheme();
  return (
    <View style={styles.header}>
      {noBack ? <View style={{ width: 44 }} /> : <RoundBtn icon={onDark ? 'close' : 'back'} label="Kembali" onPress={onBack ?? nav.pop} bg={onDark ? 'rgba(255,255,255,0.16)' : undefined} color={onDark ? '#fff' : undefined} />}
      <View pointerEvents="none" style={styles.headerTitle}>
        <Txt s={17} w="semibold" c={onDark ? 'white' : 'text'} style={{ color: onDark ? '#fff' : t.text }}>
          {title}
        </Txt>
      </View>
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export function Body({ children, scroll = true, pad = 24, style }: { children: React.ReactNode; scroll?: boolean; pad?: number; style?: StyleProp<ViewStyle> }) {
  if (!scroll) return <View style={[{ flex: 1, paddingHorizontal: pad }, style]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ paddingHorizontal: pad, paddingBottom: 24 }, style]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

/** Area tombol di bawah layar. */
export function Footer({ children }: { children: React.ReactNode }) {
  return <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8 }}>{children}</View>;
}

/* ───────── tombol ───────── */
export function Btn({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style,
  small,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'soft' | 'outline' | 'black' | 'danger';
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const t = useTheme();
  const v = {
    primary: { bg: t.primary, fg: t.onPrimary, border: 'transparent' },
    soft: { bg: t.chip, fg: t.text, border: 'transparent' },
    outline: { bg: t.card, fg: t.text, border: t.border },
    black: { bg: t.text, fg: t.bg, border: 'transparent' },
    danger: { bg: t.red, fg: '#fff', border: 'transparent' },
  }[variant];
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        { height: small ? 40 : 56, borderRadius: 28, backgroundColor: v.bg, borderWidth: 1, borderColor: v.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: small ? 16 : 20, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon}
      <Text style={{ fontFamily: fonts.semibold, fontSize: small ? 14 : 17, color: v.fg }}>{label}</Text>
    </Pressable>
  );
}

export function LinkBtn({ label, onPress, color }: { label: string; onPress?: () => void; color?: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} style={{ alignItems: 'center', paddingVertical: 12 }}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: color ?? t.primary }}>{label}</Text>
    </Pressable>
  );
}

/* ───────── kartu, daftar, banner ───────── */
export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const t = useTheme();
  const base = [{ backgroundColor: t.card, borderRadius: 20, padding: 16 }, style];
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [...base, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  return <View style={base}>{children}</View>;
}

export function SectionLabel({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 8 }}>
      <Txt s={14} w="medium" c="muted">
        {children}
      </Txt>
      {right}
    </View>
  );
}

/** Daftar baris dalam satu kartu, dengan garis pemisah otomatis. */
export function List({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[{ backgroundColor: t.card, borderRadius: 20, paddingHorizontal: 16 }, style]}>
      {items.map((c, i) => (
        <View key={i} style={i < items.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border } : undefined}>
          {c}
        </View>
      ))}
    </View>
  );
}

export function Bubble({ icon, size = 40, tone = 'primary', color }: { icon: IconName; size?: number; tone?: 'primary' | 'red' | 'green'; color?: string }) {
  const t = useTheme();
  const bg = tone === 'red' ? t.redSoft : tone === 'green' ? t.greenSoft : t.tint;
  const fg = color ?? (tone === 'red' ? t.red : tone === 'green' ? t.green : t.primary);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size * 0.5} color={fg} />
    </View>
  );
}

export function Row({
  title,
  sub,
  left,
  right,
  onPress,
  chevron,
  titleColor,
  style,
}: {
  title: string;
  sub?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  titleColor?: Tone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const inner = (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: 56 }, style]}>
      {left}
      <View style={{ flex: 1 }}>
        <Txt s={16} w="medium" c={titleColor ?? 'text'}>
          {title}
        </Txt>
        {sub ? (
          <Txt s={13} c="muted">
            {sub}
          </Txt>
        ) : null}
      </View>
      {right}
      {chevron ? <Icon name="chevronRight" size={18} color={t.muted} /> : null}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {inner}
    </Pressable>
  );
}

export function Banner({ icon = 'shieldCheck', children, tone = 'tint' }: { icon?: IconName; children: React.ReactNode; tone?: 'tint' | 'red' | 'green' }) {
  const t = useTheme();
  const bg = tone === 'red' ? t.redSoft : tone === 'green' ? t.greenSoft : t.tint;
  const fg = tone === 'red' ? t.red : t.tintText;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: bg, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14 }}>
      <Icon name={icon} size={20} color={fg} />
      <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, color: fg }}>{children}</Text>
    </View>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'green' | 'red' }) {
  const t = useTheme();
  const bg = tone === 'green' ? t.greenSoft : tone === 'red' ? t.redSoft : t.tint;
  const fg = tone === 'green' ? t.green : tone === 'red' ? t.red : t.primary;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: fg }}>{label}</Text>
    </View>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: t.card, borderWidth: selected ? 2 : 1, borderColor: selected ? t.primary : t.border }}
    >
      {icon ? <Icon name={icon} size={14} color={selected ? t.primary : t.muted} /> : null}
      <Text style={{ fontFamily: selected ? fonts.semibold : fonts.medium, fontSize: 14, color: selected ? t.primary : t.text }}>{label}</Text>
    </Pressable>
  );
}

export function Avatar({ name, size = 56, bg }: { name: string; size?: number; bg?: string }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg ?? t.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.bold, fontSize: size * 0.4, color: '#fff' }}>{(name[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}

export function Logo({ source, size = 40 }: { source: ImageSourcePropType; size?: number }) {
  return <Image source={source} style={{ width: size, height: size, borderRadius: size / 2 }} />;
}

export function IconDisc({ icon, bg, color = '#fff', size = 40 }: { icon: IconName; bg: string; color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size * 0.5} color={color} />
    </View>
  );
}

/* ───────── form ───────── */
export function Field({ label, error, hint, style, ...rest }: TextInputProps & { label: string; error?: string; hint?: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      <Txt s={13} c="muted" style={{ marginBottom: 6 }}>
        {label}
      </Txt>
      <TextInput
        {...rest}
        onFocus={(e) => {
          setFocus(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={t.muted}
        style={{
          height: 56,
          borderRadius: 16,
          paddingHorizontal: 16,
          fontFamily: fonts.regular,
          fontSize: 16,
          color: t.text,
          backgroundColor: t.card,
          borderWidth: focus || error ? 2 : 1,
          borderColor: error ? t.red : focus ? t.primary : t.border,
          ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
        }}
      />
      {error ? (
        <Txt s={13} c="red" style={{ marginTop: 6 }}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt s={13} c="muted" style={{ marginTop: 6 }}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

export function CheckBox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => onChange(!checked)} accessibilityRole="checkbox" accessibilityState={{ checked }} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 4 }}>
      <View style={{ width: 24, height: 24, borderRadius: 7, backgroundColor: checked ? t.primary : t.card, borderWidth: 2, borderColor: checked ? t.primary : t.border, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        {checked ? <Icon name="check" size={14} color="#fff" stroke={3} /> : null}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const t = useTheme();
  const v = useState(() => new Animated.Value(value ? 1 : 0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: value ? 1 : 0, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: nd }).start();
  }, [value, v]);
  return (
    <Pressable onPress={() => onChange(!value)} accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }}>
      <View style={{ width: 51, height: 31, borderRadius: 16, backgroundColor: value ? t.primary : t.chip, borderWidth: value ? 0 : 1, borderColor: t.border, justifyContent: 'center' }}>
        <Animated.View style={{ width: 27, height: 27, borderRadius: 14, backgroundColor: '#fff', marginLeft: 2, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }], shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 2 }} />
      </View>
    </Pressable>
  );
}

export function Segmented({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.chip, borderRadius: 14, padding: 4 }}>
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable key={o} onPress={() => onChange(o)} accessibilityRole="button" accessibilityState={{ selected: on }} style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.card : 'transparent' }}>
            <Text style={{ fontFamily: on ? fonts.semibold : fonts.medium, fontSize: 14, color: on ? t.text : t.muted }}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ───────── toast ───────── */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const v = useState(() => new Animated.Value(0))[0];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const show = useCallback(
    (m: string) => {
      setMsg(m);
      if (timer.current) clearTimeout(timer.current);
      Animated.timing(v, { toValue: 1, duration: 180, useNativeDriver: nd }).start();
      timer.current = setTimeout(() => Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: nd }).start(() => setMsg(null)), 1800);
    },
    [v],
  );
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12) + 96, alignItems: 'center', opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#111114', borderRadius: 22, paddingHorizontal: 16, height: 44 }}>
            <Icon name="check" size={16} color="#2DD4BF" stroke={3} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: '#fff' }}>{msg}</Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastCtx.Provider>
  );
}

/* ───────── bottom sheet ───────── */
export function Sheet({ visible, onClose, children, dim = true }: { visible: boolean; onClose?: () => void; children: React.ReactNode; dim?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const v = useState(() => new Animated.Value(visible ? 1 : 0))[0];
  if (visible && !mounted) setMounted(true);
  useEffect(() => {
    if (visible) {
      Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: nd }).start();
    } else {
      Animated.timing(v, { toValue: 0, duration: 200, useNativeDriver: nd }).start(() => setMounted(false));
    }
  }, [visible, v]);
  if (!mounted) return null;
  const H = Dimensions.get('window').height;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {dim ? (
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)', opacity: v }]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Tutup" />
        </Animated.View>
      ) : null}
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: t.card,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingHorizontal: 24,
          paddingTop: 10,
          paddingBottom: Math.max(insets.bottom, 12) + 12,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [H * 0.5, 0] }) }],
        }}
      >
        <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: t.border, marginBottom: 14 }} />
        {children}
      </Animated.View>
    </View>
  );
}

/* ───────── tab bar ───────── */
export type TabName = 'Home' | 'Aset' | 'Riwayat' | 'Profil';
export function TabBar({ active }: { active: TabName }) {
  const t = useTheme();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const tabs: { id: TabName; label: string; icon: IconName }[] = [
    { id: 'Home', label: 'Beranda', icon: 'home' },
    { id: 'Aset', label: 'Aset', icon: 'wallet' },
    { id: 'Riwayat', label: 'Riwayat', icon: 'clock' },
    { id: 'Profil', label: 'Profil', icon: 'user' },
  ];
  const item = (x: (typeof tabs)[number]) => {
    const on = x.id === active;
    return (
      <Pressable key={x.id} onPress={() => (on ? null : nav.reset(x.id))} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', gap: 3, paddingTop: 12 }}>
        <Icon name={x.icon} size={22} color={on ? t.primary : t.muted} />
        <Text style={{ fontFamily: on ? fonts.semibold : fonts.regular, fontSize: 11, color: on ? t.primary : t.muted }}>{x.label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={{ backgroundColor: t.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, flexDirection: 'row', paddingBottom: Math.max(insets.bottom, 10) + 4, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: -3 }, elevation: 12 }}>
      {item(tabs[0])}
      {item(tabs[1])}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Pressable
          onPress={() => nav.push('Scan')}
          accessibilityRole="button"
          accessibilityLabel="Scan QRIS"
          style={({ pressed }) => ({ position: 'absolute', top: -22, width: 56, height: 56, borderRadius: 28, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: t.card, opacity: pressed ? 0.85 : 1 })}
        >
          <Icon name="scan" size={26} color="#fff" />
        </Pressable>
      </View>
      {item(tabs[2])}
      {item(tabs[3])}
    </View>
  );
}

const styles = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  headerTitle: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
