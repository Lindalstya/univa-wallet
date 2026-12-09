import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Banner, Header, Screen, Txt, useToast } from '../kit';
import { useNav, useRoute } from '../nav';
import { Keypad, PinDots, PinStatus, useKeyboardDigits, useShake } from '../pinpad';
import { useStore } from '../store';

const PIN_LENGTH = 6;

/** PIN terlalu mudah: semua digit sama, atau berurutan naik/turun (123456, 654321). */
export function isWeakPin(pin: string): boolean {
  const d = pin.split('').map(Number);
  const same = d.every((x) => x === d[0]);
  const up = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  const down = d.every((x, i) => i === 0 || x === d[i - 1] - 1);
  return same || up || down;
}

/**
 * F1 (Buat PIN 6 digit) + F2 (Ulangi PIN).
 * params.then: 'siap' (setelah daftar) | 'home' (setelah masuk) | 'ubah' (ganti PIN dari Keamanan).
 * PIN hanya disimpan di memori (store). Untuk produksi: expo-secure-store + hash di sisi server.
 */
export function PinCreate() {
  const nav = useNav();
  const { params } = useRoute<{ then?: 'siap' | 'home' | 'ubah' }>();
  const store = useStore();
  const toast = useToast();
  // ganti PIN: minta PIN lama dulu (kalau sudah pernah dibuat)
  const [phase, setPhase] = useState<'old' | 'create' | 'confirm'>(params?.then === 'ubah' && store.pin !== null ? 'old' : 'create');
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<PinStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [shake, runShake] = useShake();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const fail = (msg: string) => {
    setStatus('error');
    setError(msg);
    runShake();
    later(() => {
      setPin('');
      setStatus('idle');
    }, 650);
  };

  const finish = (full: string) => {
    store.setPin(full);
    const to = params?.then ?? 'home';
    if (to === 'siap') nav.replace('DompetSiap');
    else if (to === 'ubah') {
      nav.pop();
      toast('PIN berhasil diubah');
    } else nav.reset('Home');
  };

  const evaluate = (full: string) => {
    if (phase === 'old') {
      if (!store.checkPin(full)) return fail('PIN lama salah. Coba lagi.');
      setStatus('ok');
      later(() => {
        setPin('');
        setStatus('idle');
        setPhase('create');
      }, 300);
    } else if (phase === 'create') {
      if (full === store.pin) return fail('PIN baru harus berbeda dari PIN lama.');
      if (isWeakPin(full)) return fail('PIN terlalu mudah ditebak. Hindari angka berulang atau berurutan.');
      later(() => {
        setFirst(full);
        setPin('');
        setPhase('confirm');
      }, 220);
    } else if (full === first) {
      setStatus('ok');
      later(() => finish(full), 500);
    } else {
      fail('PIN tidak sama. Coba masukkan lagi.');
    }
  };

  const onDigit = (d: string) => {
    if (status !== 'idle' || pin.length >= PIN_LENGTH) return;
    const next = pin + d;
    setError(null);
    setPin(next);
    if (next.length === PIN_LENGTH) evaluate(next);
  };
  const onDelete = () => {
    if (status !== 'idle') return;
    setError(null);
    setPin((p) => p.slice(0, -1));
  };
  useKeyboardDigits(onDigit, onDelete);

  const goBack = () => {
    if (phase === 'confirm') {
      // dari ulangi PIN balik ke buat PIN (tetap lewat verifikasi PIN lama yang sudah benar)
      setPhase('create');
      setFirst('');
      setPin('');
      setStatus('idle');
      setError(null);
    } else nav.pop();
  };

  const confirm = phase === 'confirm';
  const old = phase === 'old';
  const ubah = params?.then === 'ubah';
  return (
    <Screen>
      <Header onBack={goBack} />
      <View style={{ paddingHorizontal: 24 }}>
        <Txt s={30} w="bold" style={{ letterSpacing: -0.4, marginTop: 4 }}>
          {old ? 'Masukkan PIN lama' : confirm ? (ubah ? 'Ulangi PIN baru' : 'Ulangi PIN') : ubah ? 'Buat PIN baru' : 'Buat PIN 6 digit'}
        </Txt>
        <Txt c="muted" style={{ marginTop: 10 }}>
          {old
            ? 'Untuk keamanan, masukkan PIN yang kamu pakai sekarang.'
            : confirm
              ? 'Masukkan lagi PIN yang sama untuk konfirmasi.'
              : 'PIN dipakai untuk membuka UNIVA dan menyetujui setiap transaksi.'}
        </Txt>
        <View style={{ marginTop: 36 }}>
          <PinDots count={pin.length} status={status} shake={shake} />
        </View>
        <View style={{ minHeight: 58, marginTop: 28 }}>
          {error ? <Banner icon="alert" tone="red">{error}</Banner> : phase === 'create' ? <Banner>Hindari tanggal lahir atau angka berurutan seperti 123456.</Banner> : null}
        </View>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ paddingBottom: 32 }}>
        <Keypad onDigit={onDigit} onDelete={onDelete} />
      </View>
    </Screen>
  );
}
