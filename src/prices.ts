import { CryptoId } from './data';

/** Harga kripto live dari API publik CoinGecko (IDR). Tidak ada data pengguna yang dikirim. */
const BASE = 'https://api.coingecko.com/api/v3';
export const GECKO_ID: Record<CryptoId, string> = { BTC: 'bitcoin', ETH: 'ethereum', USDT: 'tether' };

export type Market = { rate: number; change24h: number; high24h: number; low24h: number; spark: number[] };
export type Markets = Record<CryptoId, Market>;

async function getJson<T>(url: string, timeoutMs = 10_000): Promise<T> {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(id);
  }
}

type Row = { id: string; current_price: number; high_24h: number; low_24h: number; price_change_percentage_24h_in_currency?: number; price_change_percentage_24h?: number; sparkline_in_7d?: { price: number[] } };

export async function fetchMarkets(): Promise<Markets> {
  const ids = Object.values(GECKO_ID).join(',');
  const rows = await getJson<Row[]>(`${BASE}/coins/markets?vs_currency=idr&ids=${ids}&sparkline=true&price_change_percentage=24h`);
  const out = {} as Markets;
  (Object.keys(GECKO_ID) as CryptoId[]).forEach((k) => {
    const r = rows.find((x) => x.id === GECKO_ID[k]);
    if (!r || !(r.current_price > 0)) throw new Error('data harga tidak lengkap');
    out[k] = {
      rate: r.current_price,
      change24h: r.price_change_percentage_24h_in_currency ?? r.price_change_percentage_24h ?? 0,
      high24h: r.high_24h,
      low24h: r.low_24h,
      spark: r.sparkline_in_7d?.price ?? [],
    };
  });
  return out;
}

export type Range = '1J' | '1H' | '1M' | '1B' | '1T';
const DAYS: Record<Range, number> = { '1J': 1, '1H': 1, '1M': 7, '1B': 30, '1T': 365 };
const cache = new Map<string, { at: number; data: number[] }>();

/** Deret harga untuk grafik. Hasil di-cache 60 detik supaya ganti rentang tidak boros kuota. */
export async function fetchChart(id: CryptoId, range: Range): Promise<number[]> {
  const key = `${id}:${DAYS[range]}`;
  const hit = cache.get(key);
  let data: number[];
  if (hit && Date.now() - hit.at < 60_000) data = hit.data;
  else {
    const j = await getJson<{ prices: [number, number][] }>(`${BASE}/coins/${GECKO_ID[id]}/market_chart?vs_currency=idr&days=${DAYS[range]}`);
    data = j.prices.map((p) => p[1]);
    if (data.length < 2) throw new Error('data grafik kosong');
    cache.set(key, { at: Date.now(), data });
  }
  return range === '1J' ? data.slice(-12) : data; // 1 jam terakhir = ±12 titik 5 menit
}
