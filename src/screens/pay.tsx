import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, View } from 'react-native';
import { AccountId, CRYPTO, CryptoId, MIN_TOPUP } from '../data';
import { dec, mmss, rp } from '../format';
import { useCountdown, useReduceMotion } from '../hooks';
import { Icon } from '../icons';
import { Banner, Body, Btn, Bubble, Card, Footer, Header, IconDisc, LinkBtn, Logo, Screen, Sheet, Txt, useToast } from '../kit';
import { useNav, useRoute } from '../nav';
import { Keypad, PinDots, PinStatus, useKeyboardDigits, useShake } from '../pinpad';
import { SourceId, Store, useStore } from '../store';
import { useTheme } from '../theme';

const nd = Platform.OS !== 'web';

export type PayParams = { merchant: string; amount: number; source: SourceId; rate?: number; lockedAt?: number };
export type TopUpParams = { amount: number; asset: CryptoId; dest: AccountId; rate?: number; lockedAt?: number };

const assetOf = (s: SourceId) => s.slice(7) as CryptoId;
const isCrypto = (s: SourceId) => s.startsWith('crypto:');

/** Total yang harus tersedia di sumber dana (kripto: nominal + biaya konversi). */
function needed(store: Store, p: PayParams) {
  return isCrypto(p.source) ? store.quote(p.amount, assetOf(p.source)).total : p.amount;
}

/* ───────── S4 + S5 + X2: Scan QRIS & pilih sumber dana ───────── */
export function Scan() {
  const nav = useNav();
  const store = useStore();
  const t = useTheme();
  const toast = useToast();
  const reduce = useReduceMotion();
  const [torch, setTorch] = useState(false);
  const [qr, setQr] = useState<{ name: string; city: string; amount: number } | null>(null);
  const [sel, setSel] = useState<SourceId | null>(null);
  const [short, setShort] = useState(false);
  const line = useState(() => new Animated.Value(0))[0];

  // pindai otomatis (prototipe: tidak ada kamera sungguhan)
  const detect = () => {
    if (qr) return;
    const m = store.nextMerchant();
    setQr(m);
    const best = store.sources.find((s) => s.balance >= (s.kind === 'crypto' ? store.quote(m.amount, assetOf(s.id)).total : m.amount));
    setSel((best ?? store.sources[store.sources.length - 1]).id);
  };
  useEffect(() => {
    store.refreshPrices(); // harga terbaru sudah siap saat sheet sumber dana muncul
    const id = setTimeout(detect, 2800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (reduce) {
      line.setValue(0.5);
      return;
    }
    const l = Animated.loop(
      Animated.sequence([
        Animated.timing(line, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: nd }),
        Animated.timing(line, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: nd }),
      ]),
    );
    l.start();
    return () => l.stop();
  }, [reduce, line]);

  const chosen = store.sources.find((s) => s.id === sel);
  const params: PayParams | null = qr && sel ? { merchant: qr.name, amount: qr.amount, source: sel } : null;
  const waitingPrice = chosen?.kind === 'crypto' && !store.priceReady;
  const lacks = params && chosen ? chosen.balance < needed(store, params) : false;

  const next = () => {
    if (!params) return;
    if (lacks) return setShort(true);
    if (isCrypto(params.source)) nav.push('Konversi', params);
    else confirmOrPay(nav, store, params);
  };

  const dark = '#150A1F';
  const shortfall = params && chosen ? Math.max(0, needed(store, params) - chosen.balance) : 0;
  const topup = Math.max(MIN_TOPUP, Math.ceil(shortfall / 10_000) * 10_000);
  const isWallet = chosen?.kind === 'ewallet';

  return (
    <Screen bg={dark} bottomInset={false}>
      <Header title="Scan QRIS" onDark />
      <Pressable onPress={detect} accessibilityRole="button" accessibilityLabel="Pindai kode QRIS" style={{ alignItems: 'center', marginTop: 28 }}>
        <View style={{ width: 270, height: 270, borderRadius: 40, borderWidth: 4, borderColor: '#fff', overflow: 'hidden' }}>
          <Animated.View style={{ position: 'absolute', left: 16, right: 16, height: 3, borderRadius: 2, backgroundColor: '#2DD4BF', top: 14, transform: [{ translateY: line.interpolate({ inputRange: [0, 1], outputRange: [0, 232] }) }] }} />
        </View>
      </Pressable>
      <Txt s={20} w="bold" c="white" align="center" style={{ marginTop: 32 }}>
        Arahkan kamera ke kode QRIS
      </Txt>
      <Txt s={14} align="center" style={{ marginTop: 8, paddingHorizontal: 48, color: 'rgba(255,255,255,0.65)' }}>
        Pastikan seluruh kode terlihat di dalam bingkai.
      </Txt>
      <Txt s={12} align="center" style={{ marginTop: 6, color: 'rgba(255,255,255,0.4)' }}>
        Prototipe: kode terbaca otomatis atau ketuk bingkai.
      </Txt>
      <View style={{ flex: 1 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 36, paddingBottom: 48 }}>
        {[
          { label: 'Senter', icon: torch ? 'flash' : 'flashOff', on: torch, fn: () => setTorch((v) => !v) },
          { label: 'Galeri', icon: 'image', on: false, fn: () => toast('Galeri belum tersedia di prototipe') },
        ].map((b) => (
          <Pressable key={b.label} onPress={b.fn} accessibilityRole="button" style={{ alignItems: 'center', gap: 8 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: b.on ? '#fff' : 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={b.icon as 'flash'} size={24} color={b.on ? '#111114' : '#fff'} />
            </View>
            <Txt s={13} c="white">
              {b.label}
            </Txt>
          </Pressable>
        ))}
      </View>

      {/* S5: pilih sumber dana */}
      <Sheet visible={!!qr && !short} onClose={() => nav.pop()}>
        {qr ? (
          <View>
            <Txt c="muted">Bayar ke {qr.name}</Txt>
            <Txt s={36} w="bold" style={{ letterSpacing: -0.5 }}>
              {rp(qr.amount)}
            </Txt>
            <Txt s={14} c="muted">
              QRIS · {qr.city}
            </Txt>
            <Txt s={15} w="medium" c="muted" style={{ marginTop: 18, marginBottom: 10 }}>
              Pilih sumber dana
            </Txt>
            <View style={{ gap: 10 }}>
              {store.sources.map((s) => {
                const on = s.id === sel;
                const need = s.kind === 'crypto' ? store.quote(qr.amount, assetOf(s.id)).total : qr.amount;
                const loading = s.kind === 'crypto' && !store.priceReady;
                const insufficient = !loading && s.balance < need;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setSel(s.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: t.bg, borderWidth: on ? 2 : 1, borderColor: on ? t.primary : t.border }}
                  >
                    {s.kind === 'ewallet' ? <Logo source={require('../../assets/logo/gopay.png')} /> : s.kind === 'crypto' ? <Logo source={CRYPTO[assetOf(s.id)].logo} /> : <IconDisc icon="bank" bg="#111114" />}
                    <View style={{ flex: 1 }}>
                      <Txt s={16} w="semibold">
                        {s.label}
                      </Txt>
                      <Txt s={13} c={insufficient ? 'red' : 'muted'}>
                        {loading ? 'Memuat harga live…' : insufficient ? 'Saldo kurang' : s.sub}
                      </Txt>
                    </View>
                    <Txt s={15} w="medium">
                      {loading ? '…' : rp(s.balance)}
                    </Txt>
                    <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? t.primary : t.border, backgroundColor: on ? t.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                      {on ? <Icon name="check" size={14} color="#fff" stroke={3} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Btn label={waitingPrice ? 'Memuat harga…' : 'Lanjut'} disabled={waitingPrice} onPress={next} style={{ marginTop: 18 }} />
          </View>
        ) : null}
      </Sheet>

      {/* X2: saldo tidak cukup */}
      <Sheet visible={short} onClose={() => setShort(false)}>
        {params && chosen ? (
          <View style={{ alignItems: 'center' }}>
            <Bubble icon="card" size={56} tone="red" />
            <Txt s={20} w="bold" style={{ marginTop: 14 }}>
              Saldo tidak cukup
            </Txt>
            <Txt c="muted" align="center" style={{ marginTop: 8, marginBottom: 18 }}>
              Saldo {chosen.kind === 'ewallet' ? 'e-wallet' : chosen.kind === 'crypto' ? 'kripto' : 'rekening'} {rp(chosen.balance)}, kurang {rp(shortfall)} untuk bayar {rp(params.amount)}.{isWallet ? ' Top up dulu atau pilih sumber dana lain.' : ' Pilih sumber dana lain.'}
            </Txt>
            <View style={{ alignSelf: 'stretch', gap: 10 }}>
              {isWallet ? (
                <Btn
                  label={`Top up ${rp(topup)}`}
                  onPress={() => {
                    setShort(false);
                    nav.push('TopUp', { amount: topup, dest: chosen.label });
                  }}
                />
              ) : store.connected.length === 0 && chosen.kind !== 'crypto' ? (
                <Btn label="Hubungkan akun" onPress={() => nav.push('Hubungkan')} />
              ) : null}
              <Btn label="Pilih sumber lain" variant="soft" onPress={() => setShort(false)} />
            </View>
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}

/** Setelah sumber dipilih/disetujui: minta PIN, atau langsung bayar bila "PIN untuk setiap transaksi" dimatikan. */
export function confirmOrPay(nav: ReturnType<typeof useNav>, store: Store, p: PayParams) {
  if (store.prefs.pinPerTx) return nav.push('KonfirmasiPin', { kind: 'pay', ...p });
  const tx = store.pay(p);
  nav.reset('Home');
  nav.push('DetailTransaksi', { id: tx.id, fromPay: true });
}

/* ───────── S6 + X3 (dan T2): tampilan kurs terkunci ───────── */
export function QuoteView({
  asset,
  amount,
  headLabel,
  headAmount,
  headSub,
  resultLabel,
  agreeLabel,
  backLabel,
  onAgree,
  title = 'Konversi ke rupiah',
}: {
  title?: string;
  asset: CryptoId;
  amount: number;
  headLabel: string;
  headAmount: number;
  headSub: string;
  resultLabel: string;
  agreeLabel: string;
  backLabel: string;
  onAgree: (lockedRate: number, lockedAt: number) => void;
}) {
  const nav = useNav();
  const store = useStore();
  const t = useTheme();
  // kurs dikunci dari harga live yang baru diambil; null = sedang mengambil / gagal
  const [rate, setRate] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [lockedAt, setLockedAt] = useState(0);
  const [left, restart] = useCountdown(30, rate != null);
  const { refreshPrices } = store;
  const apply = (m: Awaited<ReturnType<typeof refreshPrices>>) => {
    if (!m) return setFailed(true);
    setRate(m[asset].rate);
    setLockedAt(Date.now());
    restart(30);
  };
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    let alive = true;
    refreshPrices().then((m) => alive && applyRef.current(m));
    return () => {
      alive = false;
    };
  }, [refreshPrices]);
  const lock = async () => {
    setFailed(false);
    setRate(null);
    apply(await refreshPrices());
  };
  const q = store.quote(amount, asset, rate ?? undefined);
  const expired = rate != null && left <= 0;

  const row = (label: string, value: string, strong?: boolean) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11 }}>
      <Txt s={15} c={strong ? 'text' : 'muted'} w={strong ? 'semibold' : 'regular'}>
        {label}
      </Txt>
      <Txt s={strong ? 17 : 15} w={strong ? 'bold' : 'medium'} c={strong ? 'primary' : 'text'}>
        {value}
      </Txt>
    </View>
  );

  return (
    <Screen>
      <Header title={title} />
      <Body>
        <Card style={{ padding: 18 }}>
          <Txt s={13} c="muted">
            {headLabel}
          </Txt>
          <Txt s={30} w="bold" style={{ marginTop: 2 }}>
            {rp(headAmount)}
          </Txt>
          <Txt s={13} c="muted">
            {headSub}
          </Txt>
        </Card>

        <View style={{ alignItems: 'center', marginVertical: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: expired || failed ? t.redSoft : t.tint, borderRadius: 16, paddingHorizontal: 14, height: 32 }}>
            <Icon name="clock" size={15} color={expired || failed ? t.red : t.primary} />
            <Txt s={13} w="semibold" style={{ color: expired || failed ? t.red : t.primary }}>
              {failed ? 'Harga tidak bisa dimuat' : rate == null ? 'Mengambil kurs live…' : expired ? 'Kurs kedaluwarsa' : `Kurs live terkunci ${mmss(left)}`}
            </Txt>
          </View>
        </View>

        <Card style={{ paddingVertical: 8, paddingHorizontal: 18 }}>
          <View style={expired || rate == null ? { opacity: 0.45 } : null}>
            {row('Kripto dipakai', rate == null ? '…' : `${dec(q.crypto, CRYPTO[asset].decimals)} ${asset}`)}
            {row('Kurs', rate == null ? '…' : `1 ${asset} = ${rp(q.rate)}`)}
            {row('Biaya konversi', rp(q.fee))}
            <View style={{ height: 1, backgroundColor: t.border }} />
            {row(resultLabel, rp(amount), true)}
          </View>
        </Card>

        <View style={{ marginTop: 16 }}>
          {failed ? (
            <Banner icon="alert">Tidak bisa mengambil harga live. Cek koneksi internet lalu coba lagi. Kami tidak memakai harga perkiraan untuk transaksi.</Banner>
          ) : expired ? (
            <Banner icon="clock">Kurs sudah lewat 30 detik. Perbarui kurs untuk mengambil harga terbaru sebelum lanjut.</Banner>
          ) : (
            <Banner>Kurs diambil dari harga pasar live dan dikunci 30 detik. Konversi diproses oleh mitra berlisensi.</Banner>
          )}
        </View>
      </Body>
      <Footer>
        {failed || expired ? (
          <Btn label={failed ? 'Coba lagi' : 'Perbarui kurs'} onPress={lock} />
        ) : (
          <Btn label={rate == null ? 'Mengambil kurs…' : agreeLabel} disabled={rate == null} onPress={() => rate != null && onAgree(rate, lockedAt)} />
        )}
        <LinkBtn label={backLabel} onPress={nav.pop} />
      </Footer>
    </Screen>
  );
}

export function Konversi() {
  const nav = useNav();
  const store = useStore();
  const { params } = useRoute<PayParams>();
  return (
    <QuoteView
      asset={assetOf(params.source)}
      amount={params.amount}
      headLabel="Total pembayaran"
      headAmount={params.amount}
      headSub={`${params.merchant} · QRIS`}
      resultLabel="Rupiah diterima"
      agreeLabel="Setuju dan lanjut"
      backLabel="Ganti sumber dana"
      onAgree={(rate, lockedAt) => confirmOrPay(nav, store, { ...params, rate, lockedAt })}
    />
  );
}

/* ───────── S7: Konfirmasi pembayaran (PIN) — juga dipakai Top up ───────── */
type ConfirmParams = ({ kind: 'pay' } & PayParams) | ({ kind: 'topup' | 'convert' } & TopUpParams);

export function KonfirmasiPin() {
  const nav = useNav();
  const store = useStore();
  const t = useTheme();
  const toast = useToast();
  const { params } = useRoute<ConfirmParams>();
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

  const isPay = params.kind === 'pay';
  const asset: CryptoId = isPay ? (isCrypto(params.source) ? assetOf(params.source) : 'BTC') : params.asset;
  const amount = params.amount;
  const viaCrypto = isPay ? isCrypto(params.source) : true;
  const q = store.quote(amount, asset, params.rate);
  const fee = viaCrypto ? q.fee : 0;

  const complete = () => {
    // kurs hanya berlaku sebentar: kalau terlalu lama di layar PIN, minta perbarui
    if (viaCrypto && params.lockedAt && Date.now() - params.lockedAt > 120_000) {
      toast('Kurs sudah kedaluwarsa. Perbarui kurs dulu.');
      setPin('');
      setStatus('idle');
      nav.pop();
      return;
    }
    const tx = isPay ? store.pay(params) : params.kind === 'convert' ? store.convert(params.amount, params.asset, params.dest, params.rate) : store.topUp(params.amount, params.asset, params.dest, params.rate);
    nav.reset('Home');
    nav.push('DetailTransaksi', { id: tx.id, fromPay: true });
  };

  const onDigit = (d: string) => {
    if (status !== 'idle' || pin.length >= 6) return;
    const next = pin + d;
    setPin(next);
    setError(null);
    if (next.length === 6) {
      if (store.checkPin(next)) {
        setStatus('ok');
        later(complete, 350);
      } else {
        setStatus('error');
        setError('PIN salah. Coba lagi.');
        runShake();
        later(() => {
          setPin('');
          setStatus('idle');
        }, 650);
      }
    }
  };
  const onDelete = () => status === 'idle' && setPin((p) => p.slice(0, -1));
  useKeyboardDigits(onDigit, onDelete);

  const rows: [string, string][] = isPay
    ? [
        ['Merchant', params.merchant],
        ['Sumber dana', isCrypto(params.source) ? `Aset kripto (${asset})` : params.source.slice(4)],
        ...(viaCrypto ? ([['Kripto dipakai', `${dec(q.crypto, CRYPTO[asset].decimals)} ${asset}`]] as [string, string][]) : []),
        ['Biaya', rp(fee)],
        ['Nominal bayar', rp(amount)],
      ]
    : [
        ['Tujuan', params.kind === 'convert' && params.dest.length > 0 && ['BCA', 'BRI', 'Mandiri', 'BNI'].includes(params.dest) ? `Rekening ${params.dest}` : params.dest],
        ['Sumber dana', `Aset kripto (${asset})`],
        ['Kripto dipakai', `${dec(q.crypto, CRYPTO[asset].decimals)} ${asset}`],
        ['Biaya', rp(fee)],
        [params.kind === 'convert' ? 'Rupiah diterima' : 'Saldo masuk', rp(amount)],
      ];

  return (
    <Screen>
      <Header title={isPay ? 'Konfirmasi pembayaran' : params.kind === 'convert' ? 'Konfirmasi konversi' : 'Konfirmasi top up'} />
      <View style={{ paddingHorizontal: 24 }}>
        <View style={{ backgroundColor: t.chip, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 }}>
          {rows.map(([k, v], i) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9 }}>
              <Txt s={15} c="muted">
                {k}
              </Txt>
              <Txt s={i === rows.length - 1 ? 17 : 15} w={i === rows.length - 1 ? 'bold' : 'medium'}>
                {v}
              </Txt>
            </View>
          ))}
        </View>
        <Txt s={19} w="semibold" align="center" style={{ marginTop: 24 }}>
          Masukkan PIN
        </Txt>
        <View style={{ marginTop: 18 }}>
          <PinDots count={pin.length} status={status} shake={shake} />
        </View>
        <Txt s={14} c="red" align="center" style={{ marginTop: 12, minHeight: 20 }}>
          {error ?? ' '}
        </Txt>
      </View>
      <View style={{ flex: 1 }} />
      <Keypad onDigit={onDigit} onDelete={onDelete} />
      {store.prefs.biometric ? (
        <LinkBtn
          label="Pakai Face ID"
          onPress={() => {
            // prototipe: biometrik disimulasikan berhasil
            toast('Face ID berhasil');
            setStatus('ok');
            later(complete, 450);
          }}
        />
      ) : (
        <View style={{ height: 24 }} />
      )}
    </Screen>
  );
}

