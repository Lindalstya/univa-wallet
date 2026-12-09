import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ACCOUNTS, AccountId, CRYPTO, CryptoId, EWALLET_LIMIT, FEE, MERCHANTS, SEED_TXS, Tx } from './data';
import { ThemeContext, ThemeName, palettes } from './theme';
import { group, ymd } from './format';
import { Markets, fetchMarkets } from './prices';

export type User = {
  name: string;
  email: string;
  phone: string;
  accountId: string;
  joined: number;
  provider: 'google' | 'email' | 'none';
  birth?: string;
  address?: string;
  nik?: string;
};

export type Notif = { id: string; kind: 'ok' | 'fail' | 'price' | 'verify'; title: string; body: string; time: number; read: boolean; txId?: string };

export type Prefs = {
  theme: ThemeName;
  hideBalance: boolean;
  biometric: boolean;
  pinPerTx: boolean;
  notifTx: boolean;
  notifPrice: boolean;
  notifPromo: boolean;
};

/** Sumber dana untuk bayar: akun terhubung atau aset kripto. */
export type SourceId = `acc:${AccountId}` | `crypto:${CryptoId}`;

type State = {
  user: User | null;
  pin: string | null;
  verification: 'none' | 'pending' | 'verified';
  connected: AccountId[];
  balances: Record<AccountId, number>;
  crypto: Record<CryptoId, number>;
  txs: Tx[];
  notifs: Notif[];
  prefs: Prefs;
  selectedAsset: CryptoId;
  scanCount: number;
};

const DEFAULT_PREFS: Prefs = { theme: 'terang', hideBalance: false, biometric: true, pinPerTx: true, notifTx: true, notifPrice: true, notifPromo: false };

const baseBalances = () => Object.fromEntries(ACCOUNTS.map((a) => [a.id, a.balance])) as Record<AccountId, number>;

const NOW = new Date(2026, 11, 3, 13, 0).getTime();
const SEED_NOTIFS: Notif[] = [
  { id: 'n1', kind: 'ok', title: 'Pembayaran berhasil', body: 'Rp 18.500 ke Warmindo Barokah, dibayar 0,000191 BTC.', time: new Date(2026, 11, 3, 12, 47).getTime(), read: false, txId: 'UW-20261203-0118' },
  { id: 'n2', kind: 'fail', title: 'Pembayaran gagal', body: 'Rp 21.500 ke Bakso Pak Min. Saldo e-wallet tidak cukup.', time: new Date(2026, 11, 3, 11, 2).getTime(), read: false, txId: 'UW-20261202-0097' },
  { id: 'n3', kind: 'price', title: 'BTC naik 1,2%', body: 'Nilai BTC kamu sekarang sekitar Rp 3.000.000.', time: new Date(2026, 11, 2, 18, 30).getTime(), read: true },
  { id: 'n4', kind: 'verify', title: 'Lengkapi verifikasi', body: 'Verifikasi akun untuk konversi kripto dan batas saldo lebih besar.', time: new Date(2026, 11, 2, 9, 15).getTime(), read: true },
];
export const NOTIF_NOW = NOW;

function demoState(user: User): State {
  return {
    user,
    pin: null,
    verification: 'none',
    connected: ['BCA', 'GoPay'],
    balances: baseBalances(),
    crypto: { BTC: 0.030992, ETH: 0.0125, USDT: 80 },
    txs: SEED_TXS,
    notifs: SEED_NOTIFS,
    prefs: DEFAULT_PREFS,
    selectedAsset: 'BTC',
    scanCount: 0,
  };
}

function newState(user: User): State {
  return {
    user,
    pin: null,
    verification: 'none',
    connected: [],
    balances: baseBalances(),
    crypto: { BTC: 0, ETH: 0, USDT: 0 },
    txs: [],
    notifs: [],
    prefs: DEFAULT_PREFS,
    selectedAsset: 'BTC',
    scanCount: 0,
  };
}

const EMPTY: State = { ...newState(null as unknown as User), user: null };

export type PayInput = { merchant: string; amount: number; source: SourceId; /** kurs yang dikunci di layar konversi */ rate?: number };
export type Quote = { fee: number; total: number; crypto: number; rate: number };
export type PriceStatus = 'loading' | 'live' | 'error';

export type Store = State & {
  /** harga live (null sebelum berhasil dimuat pertama kali) */
  markets: Markets | null;
  priceStatus: PriceStatus;
  priceUpdatedAt: number | null;
  /** true bila sudah ada harga live yang bisa dipakai */
  priceReady: boolean;
  /** batas saldo e-wallet sesuai status verifikasi */
  ewalletLimit: number;
  /** ambil harga terbaru; mengembalikan data baru, atau null bila gagal */
  refreshPrices: () => Promise<Markets | null>;
  /** perubahan nilai kripto yang dimiliki dalam 24 jam (Rp) */
  change24hValue: number;
  cryptoValue: (id: CryptoId) => number;
  totalCrypto: number;
  totalAccounts: number;
  total: number;
  sources: { id: SourceId; label: string; sub: string; balance: number; kind: 'bank' | 'ewallet' | 'crypto' }[];
  quote: (amount: number, asset: CryptoId, rate?: number) => Quote;
  signInDemo: (email: string, provider: 'google' | 'email') => void;
  signUp: (u: { name: string; phone: string; email: string }) => void;
  logout: () => void;
  setPin: (pin: string) => void;
  checkPin: (pin: string) => boolean;
  patchUser: (p: Partial<User>) => void;
  setPref: <K extends keyof Prefs>(k: K, v: Prefs[K]) => void;
  connect: (id: AccountId) => void;
  disconnect: (id: AccountId) => void;
  markAllRead: () => void;
  setSelectedAsset: (a: CryptoId) => void;
  nextMerchant: () => { name: string; city: string; amount: number };
  pay: (p: PayInput) => Tx;
  recordFailed: (p: PayInput, reason: string) => Tx;
  topUp: (amount: number, asset: CryptoId, destination: AccountId, rate?: number) => Tx;
  /** tukar kripto ke rupiah, masuk ke rekening bank atau e-wallet */
  convert: (amount: number, asset: CryptoId, destination: AccountId, rate?: number) => Tx;
  startVerification: (patch: Partial<User>) => void;
};

const StoreCtx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(StoreCtx);
  if (!s) throw new Error('useStore di luar StoreProvider');
  return s;
};

const capitalize = (s: string) => s.replace(/(^|[\s._-])([a-z])/g, (_, a, b) => (a === '.' || a === '_' || a === '-' ? ' ' : a) + b.toUpperCase()).trim();
const accountId = () => 'UNV-' + String(Math.floor(1000 + Math.random() * 9000)) + '-' + String(Math.floor(1000 + Math.random() * 9000));

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const ref = useRef(state);
  useEffect(() => {
    ref.current = state;
  }, [state]);

  const [markets, setMarkets] = useState<Markets | null>(null);
  const [priceStatus, setPriceStatus] = useState<PriceStatus>('loading');
  const [priceUpdatedAt, setPriceUpdatedAt] = useState<number | null>(null);
  const inflight = useRef<Promise<Markets | null> | null>(null);
  const refreshPrices = useCallback((): Promise<Markets | null> => {
    if (inflight.current) return inflight.current;
    const p = fetchMarkets()
      .then((m): Markets | null => {
        setMarkets(m);
        setPriceUpdatedAt(Date.now());
        setPriceStatus('live');
        return m;
      })
      .catch((): Markets | null => {
        setPriceStatus('error');
        return null;
      })
      .finally(() => {
        inflight.current = null;
      });
    inflight.current = p;
    return p;
  }, []);
  // ambil harga begitu ada akun yang masuk, lalu segarkan tiap 30 detik
  const signedIn = !!state.user;
  useEffect(() => {
    if (!signedIn) return;
    refreshPrices();
    const id = setInterval(refreshPrices, 30_000);
    return () => clearInterval(id);
  }, [signedIn, refreshPrices]);

  // prototipe: verifikasi KYC "disetujui" otomatis 15 detik setelah dikirim
  const verifying = state.verification === 'pending';
  useEffect(() => {
    if (!verifying) return;
    const id = setTimeout(() => {
      const now = Date.now();
      setState((p) =>
        p.verification !== 'pending'
          ? p
          : { ...p, verification: 'verified', notifs: [{ id: 'kyc' + now, kind: 'verify', title: 'Akun terverifikasi', body: `Batas saldo e-wallet naik jadi Rp ${group(EWALLET_LIMIT.verified)}.`, time: now, read: false }, ...p.notifs] },
      );
    }, 15_000);
    return () => clearTimeout(id);
  }, [verifying]);

  const rateOf = useCallback((id: CryptoId) => markets?.[id].rate ?? 0, [markets]);
  const cryptoValue = useCallback((id: CryptoId) => state.crypto[id] * rateOf(id), [state.crypto, rateOf]);
  const change24hValue = (['BTC', 'ETH', 'USDT'] as CryptoId[]).reduce((a, id) => {
    const m = markets?.[id];
    if (!m) return a;
    const now = state.crypto[id] * m.rate;
    return a + (now - now / (1 + m.change24h / 100));
  }, 0);
  const totalCrypto = (['BTC', 'ETH', 'USDT'] as CryptoId[]).reduce((a, id) => a + cryptoValue(id), 0);
  const totalAccounts = state.connected.reduce((a, id) => a + state.balances[id], 0);

  const sources = useMemo(() => {
    const list: Store['sources'] = [];
    const isEw = (id: AccountId) => ACCOUNTS.find((a) => a.id === id)!.kind === 'ewallet';
    state.connected
      .filter(isEw)
      .forEach((id) => list.push({ id: `acc:${id}`, label: id, sub: 'Saldo terhubung', balance: state.balances[id], kind: 'ewallet' }));
    state.connected
      .filter((id) => !isEw(id))
      .forEach((id) => {
        const a = ACCOUNTS.find((x) => x.id === id)!;
        list.push({ id: `acc:${id}`, label: `Rekening Bank`, sub: `${id} ···· ${a.mask?.slice(-4)}`, balance: state.balances[id], kind: 'bank' });
      });
    const best = (['BTC', 'ETH', 'USDT'] as CryptoId[]).sort((a, b) => state.crypto[b] * rateOf(b) - state.crypto[a] * rateOf(a))[0];
    list.push({ id: `crypto:${best}`, label: 'Aset kripto', sub: markets ? `${best} · dikonversi` : 'Memuat harga…', balance: state.crypto[best] * rateOf(best), kind: 'crypto' });
    return list;
  }, [state.connected, state.balances, state.crypto, rateOf, markets]);

  const quote = useCallback(
    (amount: number, asset: CryptoId, lockedRate?: number): Quote => {
      const rate = lockedRate ?? rateOf(asset);
      return { fee: FEE, total: amount + FEE, crypto: rate > 0 ? (amount + FEE) / rate : 0, rate };
    },
    [rateOf],
  );

  const addTx = (tx: Tx, notif?: Notif) =>
    setState((p) => ({ ...p, txs: [tx, ...p.txs], notifs: notif && p.prefs.notifTx ? [notif, ...p.notifs] : p.notifs }));

  const txId = (n: number) => `UW-${ymd(new Date())}-${String(n).padStart(4, '0')}`;

  const api: Store = {
    ...state,
    markets,
    priceStatus,
    priceUpdatedAt,
    priceReady: !!markets,
    ewalletLimit: state.verification === 'verified' ? EWALLET_LIMIT.verified : EWALLET_LIMIT.unverified,
    refreshPrices,
    change24hValue,
    cryptoValue,
    totalCrypto,
    totalAccounts,
    total: totalCrypto + totalAccounts,
    sources,
    quote,
    signInDemo: (email, provider) => {
      const name = capitalize(email.split('@')[0] || 'Rani Puspitasari') || 'Rani Puspitasari';
      setState(demoState({ name: name.length < 3 ? 'Rani Puspitasari' : name, email, phone: '+62 812-3456-7890', accountId: 'UNV-4829-1307', joined: new Date(2026, 10, 12).getTime(), provider }));
    },
    signUp: ({ name, phone, email }) => setState(newState({ name, phone, email, accountId: accountId(), joined: Date.now(), provider: 'none' })),
    logout: () => setState(EMPTY),
    setPin: (pin) => setState((p) => ({ ...p, pin })),
    checkPin: (pin) => (ref.current.pin === null ? true : ref.current.pin === pin),
    patchUser: (u) => setState((p) => ({ ...p, user: p.user ? { ...p.user, ...u } : p.user })),
    setPref: (k, v) => setState((p) => ({ ...p, prefs: { ...p.prefs, [k]: v } })),
    connect: (id) => setState((p) => (p.connected.includes(id) ? p : { ...p, connected: [...p.connected, id] })),
    disconnect: (id) => setState((p) => ({ ...p, connected: p.connected.filter((x) => x !== id) })),
    markAllRead: () => setState((p) => ({ ...p, notifs: p.notifs.map((n) => ({ ...n, read: true })) })),
    setSelectedAsset: (a) => setState((p) => ({ ...p, selectedAsset: a })),
    nextMerchant: () => {
      const m = MERCHANTS[ref.current.scanCount % MERCHANTS.length];
      setState((p) => ({ ...p, scanCount: p.scanCount + 1 }));
      return m;
    },
    pay: ({ merchant, amount, source, rate }) => {
      const s = ref.current;
      const now = Date.now();
      const id = txId(100 + s.txs.length);
      let tx: Tx;
      if (source.startsWith('crypto:')) {
        const asset = source.slice(7) as CryptoId;
        const q = quote(amount, asset, rate);
        tx = { id, kind: 'pay', status: 'ok', title: merchant, amount, source: 'Aset kripto', cryptoLabel: `${q.crypto.toFixed(CRYPTO[asset].decimals).replace('.', ',')} ${asset}`, rate: q.rate, time: now };
        setState((p) => ({ ...p, crypto: { ...p.crypto, [asset]: Math.max(0, p.crypto[asset] - q.crypto) } }));
      } else {
        const acc = source.slice(4) as AccountId;
        tx = { id, kind: 'pay', status: 'ok', title: merchant, amount, source: ACCOUNTS.find((a) => a.id === acc)!.kind === 'bank' ? 'Rekening bank' : 'Saldo e-wallet', time: now };
        setState((p) => ({ ...p, balances: { ...p.balances, [acc]: Math.max(0, p.balances[acc] - amount) } }));
      }
      addTx(tx, { id: 'n' + now, kind: 'ok', title: 'Pembayaran berhasil', body: `Rp ${group(amount)} ke ${merchant}.`, time: now, read: false, txId: id });
      return tx;
    },
    recordFailed: ({ merchant, amount, source }, reason) => {
      const now = Date.now();
      const id = txId(100 + ref.current.txs.length);
      const tx: Tx = { id, kind: 'pay', status: 'fail', title: merchant, amount, source: source.startsWith('crypto') ? 'Aset kripto' : 'Saldo e-wallet', reason, time: now };
      addTx(tx, { id: 'n' + now, kind: 'fail', title: 'Pembayaran gagal', body: `Rp ${group(amount)} ke ${merchant}. ${reason}.`, time: now, read: false, txId: id });
      return tx;
    },
    topUp: (amount, asset, destination, rate) => {
      const now = Date.now();
      const q = quote(amount, asset, rate);
      const id = txId(100 + ref.current.txs.length);
      const tx: Tx = { id, kind: 'topup', status: 'ok', title: `Top up ${destination}`, amount, source: 'Aset kripto', cryptoLabel: `${q.crypto.toFixed(CRYPTO[asset].decimals).replace('.', ',')} ${asset}`, rate: q.rate, time: now };
      setState((p) => ({
        ...p,
        crypto: { ...p.crypto, [asset]: Math.max(0, p.crypto[asset] - q.crypto) },
        connected: p.connected.includes(destination) ? p.connected : [...p.connected, destination],
        balances: { ...p.balances, [destination]: (p.connected.includes(destination) ? p.balances[destination] : 0) + amount },
      }));
      addTx(tx, { id: 'n' + now, kind: 'ok', title: 'Top up berhasil', body: `Rp ${group(amount)} masuk ke ${destination}.`, time: now, read: false, txId: id });
      return tx;
    },
    convert: (amount, asset, destination, rate) => {
      const now = Date.now();
      const q = quote(amount, asset, rate);
      const id = txId(100 + ref.current.txs.length);
      const tx: Tx = { id, kind: 'convert', status: 'ok', title: `Konversi ke ${destination}`, amount, source: 'Aset kripto', cryptoLabel: `${q.crypto.toFixed(CRYPTO[asset].decimals).replace('.', ',')} ${asset}`, rate: q.rate, time: now };
      setState((p) => ({
        ...p,
        crypto: { ...p.crypto, [asset]: Math.max(0, p.crypto[asset] - q.crypto) },
        connected: p.connected.includes(destination) ? p.connected : [...p.connected, destination],
        balances: { ...p.balances, [destination]: (p.connected.includes(destination) ? p.balances[destination] : 0) + amount },
      }));
      addTx(tx, { id: 'n' + now, kind: 'ok', title: 'Konversi berhasil', body: `${tx.cryptoLabel} jadi Rp ${group(amount)} di ${destination}.`, time: now, read: false, txId: id });
      return tx;
    },
    startVerification: (patch) =>
      setState((p) => ({ ...p, verification: 'pending', user: p.user ? { ...p.user, ...patch } : p.user })),
  };

  return (
    <StoreCtx.Provider value={api}>
      <ThemeContext.Provider value={palettes[state.prefs.theme]}>{children}</ThemeContext.Provider>
    </StoreCtx.Provider>
  );
}
