/** Data mock + aturan bisnis prototipe (kurs, biaya, akun). Tidak ada backend. */

export type CryptoId = 'BTC' | 'ETH' | 'USDT';

/** Harga tidak disimpan di sini: selalu live dari `store.markets` (lihat prices.ts). */
export const CRYPTO: Record<CryptoId, { name: string; decimals: number; logo: any }> = {
  BTC: { name: 'Bitcoin', decimals: 6, logo: require('../assets/logo/bitcoin.png') },
  ETH: { name: 'Ethereum', decimals: 4, logo: require('../assets/logo/ethereum.png') },
  USDT: { name: 'Tether', decimals: 2, logo: require('../assets/logo/tether.png') },
};
export const SOON = [
  { id: 'SOL', name: 'Solana', logo: require('../assets/logo/solana.png') },
  { id: 'BNB', name: 'BNB', logo: require('../assets/logo/bnb.png') },
];

export const FEE = 1_500; // biaya konversi tetap
export const QUOTE_SECONDS = 30;
export const MIN_TOPUP = 20_000;
export const MIN_CONVERT = 50_000;
/** Batas saldo uang elektronik (aturan BI): belum terverifikasi Rp 2 juta, terverifikasi Rp 10 juta. Rekening bank tanpa batas saldo. */
export const EWALLET_LIMIT = { unverified: 2_000_000, verified: 10_000_000 };

export type AccountId = 'BCA' | 'BRI' | 'Mandiri' | 'BNI' | 'GoPay' | 'OVO' | 'ShopeePay' | 'DANA' | 'LinkAja';
export const ACCOUNTS: { id: AccountId; kind: 'bank' | 'ewallet'; label: string; mask?: string; balance: number; logo?: any }[] = [
  { id: 'BCA', kind: 'bank', label: 'BCA', mask: 'Rekening •••• 4421', balance: 5_800_000 },
  { id: 'BRI', kind: 'bank', label: 'BRI', mask: 'Rekening •••• 1180', balance: 2_100_000 },
  { id: 'Mandiri', kind: 'bank', label: 'Mandiri', mask: 'Rekening •••• 7712', balance: 1_500_000 },
  { id: 'BNI', kind: 'bank', label: 'BNI', mask: 'Rekening •••• 3306', balance: 900_000 },
  { id: 'GoPay', kind: 'ewallet', label: 'GoPay', balance: 1_250_000, logo: require('../assets/logo/gopay.png') },
  { id: 'OVO', kind: 'ewallet', label: 'OVO', balance: 350_000, logo: require('../assets/logo/ovo.png') },
  { id: 'ShopeePay', kind: 'ewallet', label: 'ShopeePay', balance: 120_000, logo: require('../assets/logo/shopeepay.png') },
  { id: 'DANA', kind: 'ewallet', label: 'DANA', balance: 540_000, logo: require('../assets/logo/dana.png') },
  { id: 'LinkAja', kind: 'ewallet', label: 'LinkAja', balance: 75_000, logo: require('../assets/logo/linkaja.png') },
];

/** Merchant QRIS tiruan; scan bergilir supaya skenario "saldo kurang" ikut teruji. */
export const MERCHANTS = [
  { name: 'Warung Makan Sari', city: 'Salatiga', amount: 30_000 },
  { name: 'Toko Buku Gramedia', city: 'Salatiga', amount: 1_500_000 },
];

/** Deret harga deterministik untuk sparkline/grafik (tanpa data pasar sungguhan). */
export function series(seed: number, n: number, drift: number): number[] {
  let x = seed;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280) - 0.5;
  const out: number[] = [];
  let v = 50;
  for (let i = 0; i < n; i++) {
    v += rnd() * 10 + drift;
    out.push(v);
  }
  return out;
}

export type Tx = {
  id: string;
  kind: 'pay' | 'topup' | 'convert';
  status: 'ok' | 'fail';
  title: string; // merchant atau tujuan
  amount: number; // rupiah (positif)
  source: string; // sumber dana
  cryptoLabel?: string; // mis. "0,000325 BTC"
  rate?: number;
  reason?: string;
  time: number; // epoch ms
};

const day = (daysAgo: number, h: number, m: number) => {
  const d = new Date(2026, 11, 3 - daysAgo, h, m);
  return d.getTime();
};

export const SEED_TXS: Tx[] = [
  { id: 'UW-20261203-0118', kind: 'pay', status: 'ok', title: 'Warmindo Barokah', amount: 18_500, source: 'Aset kripto', cryptoLabel: '0,000023 BTC', rate: 885_000_000, time: day(0, 12, 47) },
  { id: 'UW-20261202-0097', kind: 'pay', status: 'fail', title: 'Bakso Pak Min', amount: 21_500, source: 'Saldo e-wallet', reason: 'Saldo tidak cukup', time: day(1, 11, 2) },
  { id: 'UW-20261201-0075', kind: 'topup', status: 'ok', title: 'Top up e-wallet', amount: 100_000, source: 'Aset kripto', cryptoLabel: '0,000115 BTC', rate: 885_000_000, time: day(2, 16, 20) },
  { id: 'UW-20261130-0061', kind: 'pay', status: 'ok', title: 'Fotokopi Sinar Jaya', amount: 7_500, source: 'Rekening bank', time: day(3, 9, 5) },
];
