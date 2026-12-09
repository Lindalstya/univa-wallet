import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Hitung mundur detik; `restart()` mengulang dari awal. Berhenti di 0. */
export function useCountdown(seconds: number, active = true): [number, (to?: number) => void] {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!active || left <= 0) return;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [left, active]);
  return [left, (to = seconds) => setLeft(to)];
}

/** true kalau pengguna mengaktifkan "kurangi gerakan" di sistem. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduce(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
