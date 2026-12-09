import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { PriceChart } from '../charts';
import { CRYPTO, CryptoId } from '../data';
import { dec, rp } from '../format';
import { Btn, Card, Footer, Header, Logo, Screen, Segmented, Txt } from '../kit';
import { useNav, useRoute } from '../nav';
import { Range, fetchChart } from '../prices';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { LiveChip } from './home';

const RANGES: Range[] = ['1J', '1H', '1M', '1B', '1T'];
const LABEL: Record<Range, string> = { '1J': '1 jam', '1H': '24 jam', '1M': '1 minggu', '1B': '1 bulan', '1T': '1 tahun' };

type Chart = { state: 'loading' } | { state: 'error' } | { state: 'ok'; data: number[] };

/** S12a: Detail aset. Harga, perubahan, dan grafik semuanya dari data live. */
export function DetailAset() {
  const nav = useNav();
  const t = useTheme();
  const s = useStore();
  const { params } = useRoute<{ id: CryptoId }>();
  const id = params.id;
  const c = CRYPTO[id];
  const m = s.markets?.[id];
  const [range, setRange] = useState<Range>('1H');
  const [chart, setChart] = useState<Chart>({ state: 'loading' });
  const [tick, setTick] = useState(0);
  const retry = useCallback(() => {
    setChart({ state: 'loading' });
    setTick((n) => n + 1);
  }, []);
  const pickRange = (r: Range) => {
    setChart({ state: 'loading' });
    setRange(r);
  };

  useEffect(() => {
    let alive = true;
    fetchChart(id, range)
      .then((data) => alive && setChart({ state: 'ok', data }))
      .catch(() => alive && setChart({ state: 'error' }));
    return () => {
      alive = false;
    };
  }, [id, range, tick]);

  // perubahan dihitung dari grafik rentang yang dipilih (bukan angka tetap)
  const series = chart.state === 'ok' ? chart.data : null;
  const first = series?.[0];
  const last = m?.rate ?? series?.[series.length - 1];
  const diff = first != null && last != null ? last - first : null;
  const pct = diff != null && first ? (diff / first) * 100 : null;
  const up = (pct ?? m?.change24h ?? 0) >= 0;
  const col = up ? t.green : t.red;

  return (
    <Screen>
      <Header title={c.name} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Logo source={c.logo} size={28} />
            <Txt s={15} c="muted">
              {id} · {c.name}
            </Txt>
          </View>
          <LiveChip />
        </View>
        <Txt s={34} w="bold" style={{ marginTop: 8, letterSpacing: -0.5 }}>
          {m ? rp(m.rate) : 'Rp …'}
        </Txt>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'baseline', marginTop: 2, minHeight: 22 }}>
          {diff != null && pct != null ? (
            <>
              <Txt s={15} w="semibold" style={{ color: col }}>
                {up ? '+' : '-'}
                {rp(Math.abs(Math.round(diff)))} ({up ? '+' : '-'}
                {dec(Math.abs(pct), 2)}%)
              </Txt>
              <Txt s={14} c="muted">
                {LABEL[range]} terakhir
              </Txt>
            </>
          ) : null}
        </View>

        <View style={{ marginTop: 18, height: 190, justifyContent: 'center' }}>
          {chart.state === 'ok' ? (
            <PriceChart data={chart.data} color={col} />
          ) : chart.state === 'loading' ? (
            <View style={{ flex: 1, borderRadius: 16, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}>
              <Txt c="muted">Memuat grafik…</Txt>
            </View>
          ) : (
            <View style={{ flex: 1, borderRadius: 16, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Txt c="muted">Grafik tidak bisa dimuat</Txt>
              <Btn label="Coba lagi" small variant="soft" onPress={retry} />
            </View>
          )}
        </View>
        <View style={{ alignSelf: 'center', marginTop: 14, width: 300 }}>
          <Segmented options={RANGES} value={range} onChange={(r) => pickRange(r as Range)} />
        </View>

        <Card style={{ marginTop: 20 }}>
          <Txt s={13} c="muted">
            Milik kamu
          </Txt>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
            <Txt s={22} w="bold">
              {dec(s.crypto[id], c.decimals)} {id}
            </Txt>
            <Txt s={14} c="muted">
              ≈ {m ? rp(s.cryptoValue(id)) : 'Rp …'}
            </Txt>
          </View>
        </Card>
        <Card style={{ marginTop: 10, paddingVertical: 6 }}>
          {[
            ['Harga tertinggi 24 jam', m ? rp(m.high24h) : '…'],
            ['Harga terendah 24 jam', m ? rp(m.low24h) : '…'],
          ].map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}>
              <Txt s={14} c="muted">
                {k}
              </Txt>
              <Txt s={14} w="medium">
                {v}
              </Txt>
            </View>
          ))}
        </Card>
        <Txt s={12} c="muted" style={{ marginTop: 12 }}>
          Sumber harga: CoinGecko, diperbarui tiap 30 detik. Kurs saat bayar dikunci 30 detik di layar konversi.
        </Txt>
      </ScrollView>
      <Footer>
        <Btn
          label="Konversi ke rupiah"
          disabled={!m}
          onPress={() => {
            s.setSelectedAsset(id);
            nav.push('KonversiKripto', { asset: id });
          }}
        />
      </Footer>
    </Screen>
  );
}
