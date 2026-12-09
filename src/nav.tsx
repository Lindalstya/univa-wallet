import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Platform, StyleSheet, View } from 'react-native';

/**
 * Navigasi ringan tanpa dependensi.
 *  - Tab (`tabs`): selalu tetap ter-mount setelah dibuka, jadi posisi gulir dan isian tidak hilang;
 *    pindah tab hanya cross-fade cepat, bar tab dirender sekali (tidak berkedip).
 *  - Tumpukan: layar di atas tab, geser masuk dan geser keluar saat kembali.
 */
export type Params = Record<string, any> | undefined;
type Entry = { key: number; name: string; params: Params; closing?: boolean };

type Nav = {
  push: (name: string, params?: Params) => void;
  pop: () => void;
  /** ganti layar teratas */
  replace: (name: string, params?: Params) => void;
  /** tab: pindah tab. Lainnya: kosongkan tumpukan dan mulai dari layar ini */
  reset: (name: string, params?: Params) => void;
  /** kembali ke layar bernama `name` (atau reset ke sana bila tak ada di tumpukan) */
  popTo: (name: string) => void;
  canGoBack: boolean;
};

const NavCtx = createContext<Nav | null>(null);
const RouteCtx = createContext<{ name: string; params: Params; focused: boolean }>({ name: '', params: undefined, focused: true });

export const useNav = () => {
  const n = useContext(NavCtx);
  if (!n) throw new Error('useNav di luar Navigator');
  return n;
};
export function useRoute<T = any>(): { name: string; params: T; focused: boolean } {
  return useContext(RouteCtx) as { name: string; params: T; focused: boolean };
}

let seq = 1;
const nd = Platform.OS !== 'web';

/** Layar di tumpukan: geser masuk, geser keluar saat `closing`. */
function StackScreen({ entry, top, hidden, onClosed, children }: { entry: Entry; top: boolean; hidden: boolean; onClosed: (key: number) => void; children: React.ReactNode }) {
  const [v] = useState(() => new Animated.Value(entry.key === 1 ? 1 : 0));
  useEffect(() => {
    if (entry.key === 1) return;
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: nd }).start();
  }, [entry.key, v]);
  useEffect(() => {
    if (!entry.closing) return;
    Animated.timing(v, { toValue: 0, duration: 190, easing: Easing.in(Easing.quad), useNativeDriver: nd }).start(() => onClosed(entry.key));
  }, [entry.closing, entry.key, v, onClosed]);
  return (
    <Animated.View
      pointerEvents={top ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFill, hidden && { display: 'none' }, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [48, 0] }) }] }]}
    >
      <RouteCtx.Provider value={{ name: entry.name, params: entry.params, focused: top }}>{children}</RouteCtx.Provider>
    </Animated.View>
  );
}

/** Layar tab: cross-fade cepat, tidak pernah di-unmount. */
function TabScreen({ active, focused, children, name }: { active: boolean; focused: boolean; children: React.ReactNode; name: string }) {
  const [v] = useState(() => new Animated.Value(active ? 1 : 0));
  const [shown, setShown] = useState(active);
  if (active && !shown) setShown(true);
  useEffect(() => {
    if (active) Animated.timing(v, { toValue: 1, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: nd }).start();
    else Animated.timing(v, { toValue: 0, duration: 100, useNativeDriver: nd }).start(({ finished }) => finished && setShown(false));
  }, [active, v]);
  return (
    <Animated.View pointerEvents={active && focused ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, !shown && { display: 'none' }, { opacity: v }]}>
      <RouteCtx.Provider value={{ name, params: undefined, focused: active && focused }}>{children}</RouteCtx.Provider>
    </Animated.View>
  );
}

export function Navigator({
  screens,
  initial,
  tabs = [],
  renderTabBar,
}: {
  screens: Record<string, React.ComponentType>;
  initial: string;
  tabs?: string[];
  renderTabBar?: (active: string) => React.ReactNode;
}) {
  const isTab = useCallback((n: string) => tabs.includes(n), [tabs]);
  const [tab, setTab] = useState<string | null>(isTab(initial) ? initial : null);
  const [visited, setVisited] = useState<string[]>(isTab(initial) ? [initial] : []);
  const [stack, setStack] = useState<Entry[]>(isTab(initial) ? [] : [{ key: seq++, name: initial, params: undefined }]);
  const stackRef = useRef(stack);
  useEffect(() => {
    stackRef.current = stack;
  }, [stack]);

  const live = (s: Entry[]) => s.filter((e) => !e.closing);
  const push = useCallback((name: string, params?: Params) => setStack((s) => [...live(s), { key: seq++, name, params }]), []);
  const pop = useCallback(
    () =>
      setStack((s) => {
        const l = live(s);
        if (l.length === 0) return s;
        const last = l[l.length - 1];
        return s.map((e) => (e.key === last.key ? { ...e, closing: true } : e));
      }),
    [],
  );
  const onClosed = useCallback((key: number) => setStack((s) => s.filter((e) => e.key !== key)), []);
  const replace = useCallback((name: string, params?: Params) => setStack((s) => [...live(s).slice(0, -1), { key: seq++, name, params }]), []);
  const reset = useCallback(
    (name: string, params?: Params) => {
      if (isTab(name)) {
        setTab(name);
        setVisited((v) => (v.includes(name) ? v : [...v, name]));
        setStack([]);
      } else {
        setTab(null);
        setVisited([]);
        setStack([{ key: seq++, name, params }]);
      }
    },
    [isTab],
  );
  const popTo = useCallback(
    (name: string) => {
      if (isTab(name)) return reset(name);
      setStack((s) => {
        const l = live(s);
        const i = l.map((e) => e.name).lastIndexOf(name);
        return i >= 0 ? l.slice(0, i + 1) : [{ key: seq++, name, params: undefined }];
      });
    },
    [isTab, reset],
  );

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (live(stackRef.current).length > 0 && (live(stackRef.current).length > 1 || tab)) {
        pop();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [pop, tab]);

  const liveCount = live(stack).length;
  const nav = useMemo<Nav>(() => ({ push, pop, replace, reset, popTo, canGoBack: liveCount > 1 || (liveCount === 1 && !!tab) }), [push, pop, replace, reset, popTo, liveCount, tab]);

  return (
    <NavCtx.Provider value={nav}>
      <View style={{ flex: 1 }}>
        {visited.map((name) => {
          const C = screens[name];
          return (
            <TabScreen key={name} name={name} active={name === tab} focused={liveCount === 0}>
              {C ? <C /> : null}
            </TabScreen>
          );
        })}
        {tab && renderTabBar ? (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
            {renderTabBar(tab)}
          </View>
        ) : null}
        {stack.map((e, i) => {
          const C = screens[e.name];
          const topIdx = stack.length - 1;
          // tab tetap tampak di bawah layar pertama; layar yang tertutup 2+ lapis disembunyikan
          return (
            <StackScreen key={e.key} entry={e} top={i === topIdx && !e.closing} hidden={i < topIdx - 1} onClosed={onClosed}>
              {C ? <C /> : null}
            </StackScreen>
          );
        })}
      </View>
    </NavCtx.Provider>
  );
}
