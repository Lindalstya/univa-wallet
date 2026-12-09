import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tx } from '../data';
import { dateTimeSlash, group, rp } from '../format';
import { Icon } from '../icons';
import { Btn, Footer, LinkBtn, Screen, Txt, useToast } from '../kit';
import { useNav, useRoute } from '../nav';
import { useStore } from '../store';
import { useTheme } from '../theme';

const shortId = (id: string) => (id.length > 16 ? `${id.slice(0, 11)}...${id.slice(-4)}` : id);

function buildRows(tx: Tx): [string, string, 'red' | undefined][] {
  const asset = tx.cryptoLabel?.split(' ')[1];
  const time = dateTimeSlash(new Date(tx.time));
  if (tx.kind === 'convert') {
    return [
      ['Rupiah masuk ke', tx.title.replace('Konversi ke ', ''), undefined],
      ['Kripto dipakai', tx.cryptoLabel ?? '-', undefined],
      ['Kurs', tx.rate ? `1 ${asset} ≈ ${rp(tx.rate)}` : '-', undefined],
      ['Waktu', time, undefined],
      ['Metode', 'Konversi kripto', undefined],
      ['Mitra konversi', 'Mitra berlisensi', undefined],
    ];
  }
  if (tx.kind === 'topup') {
    return [
      ['Tujuan', tx.title.replace('Top up ', ''), undefined],
      ['Dari kripto', tx.cryptoLabel ?? '-', undefined],
      ['Kurs', tx.rate ? `1 ${asset} ≈ ${rp(tx.rate)}` : '-', undefined],
      ['Waktu', time, undefined],
      ['Metode', 'Top up', undefined],
      ['Mitra konversi', 'Mitra berlisensi', undefined],
    ];
  }
  if (tx.status === 'fail') {
    return [
      ['Merchant', tx.title, undefined],
      ['Sumber dana', tx.source, undefined],
      ['Alasan', tx.reason ?? 'Gagal diproses', 'red'],
      ['Waktu', time, undefined],
      ['Metode', 'QRIS', undefined],
    ];
  }
  const viaCrypto = !!tx.cryptoLabel;
  return [
    ['Dibayar ke', tx.title, undefined],
    viaCrypto ? ['Jumlah dibayar', tx.cryptoLabel!, undefined] : ['Sumber dana', tx.source, undefined],
    ...(viaCrypto && tx.rate ? ([['Kurs', `1 ${asset} ≈ ${rp(tx.rate)}`, undefined]] as [string, string, undefined][]) : []),
    ['Waktu', time, undefined],
    ['Metode', 'QRIS', undefined],
    ...(viaCrypto ? ([['Mitra konversi', 'Mitra berlisensi', undefined]] as [string, string, undefined][]) : []),
  ];
}

/** S8 / T3 / S11a / X1 — bukti transaksi (berhasil atau gagal). */
export function DetailTransaksi() {
  const nav = useNav();
  const t = useTheme();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { params } = useRoute<{ id: string; fromPay?: boolean }>();
  const { txs } = useStore();
  const tx = txs.find((x) => x.id === params.id);
  const [open, setOpen] = useState(true);
  if (!tx) return <Screen>{null}</Screen>;

  const ok = tx.status === 'ok';
  const tone = ok ? t.green : t.red;
  const heading = tx.kind === 'convert' ? (ok ? 'Konversi berhasil' : 'Konversi gagal') : tx.kind === 'topup' ? (ok ? 'Top up berhasil' : 'Top up gagal') : ok ? 'Pembayaran berhasil' : 'Pembayaran gagal';
  const rows = buildRows(tx);
  const shown = open ? rows : rows.slice(0, 2);
  const back = () => (params.fromPay ? nav.reset('Home') : nav.pop());

  return (
    <Screen bottomInset={false} style={{ paddingTop: 0 }}>
      <LinearGradient colors={[ok ? t.tint : t.redSoft, t.bg]} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 420 }} />
      <View style={{ paddingTop: insets.top, height: 64 + insets.top, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 }}>
        <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Kembali" hitSlop={12}>
          <Icon name="back" size={26} color={t.text} />
        </Pressable>
        <Pressable onPress={() => nav.push('Bantuan')} accessibilityRole="button" accessibilityLabel="Bantuan" hitSlop={12}>
          <Icon name="headset" size={24} color={t.text} />
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: tone + '33', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: tone, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={ok ? 'check' : 'close'} size={34} color="#fff" stroke={3} />
            </View>
          </View>
          <Txt s={16} c="muted" style={{ marginTop: 18 }}>
            {heading}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 4 }}>
            <Txt s={52} w="bold" style={{ letterSpacing: -1, lineHeight: 62 }}>
              {group(tx.amount)}
            </Txt>
            <Txt s={52} w="bold" c="muted" style={{ letterSpacing: -1, lineHeight: 62, opacity: 0.6 }}>
              {' '}IDR
            </Txt>
          </View>
        </View>

        <View style={{ backgroundColor: t.chip, borderRadius: 24, paddingHorizontal: 20, paddingVertical: 10, marginTop: 28 }}>
          {shown.map(([k, v, c]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}>
              <Txt s={15} c="muted">
                {k}
              </Txt>
              <Txt s={15} w="medium" c={c ?? 'text'} style={{ flexShrink: 1, textAlign: 'right', marginLeft: 12 }}>
                {v}
              </Txt>
            </View>
          ))}
          {open ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 }}>
              <Txt s={15} c="muted">
                ID transaksi
              </Txt>
              <Pressable
                onPress={async () => {
                  await Clipboard.setStringAsync(tx.id);
                  toast('ID transaksi disalin');
                }}
                accessibilityRole="button"
                accessibilityLabel="Salin ID transaksi"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
              >
                <Txt s={15} w="medium">
                  {shortId(tx.id)}
                </Txt>
                <Icon name="copy" size={16} color={t.muted} />
              </Pressable>
            </View>
          ) : null}
          <Pressable onPress={() => setOpen((v) => !v)} accessibilityRole="button" style={{ flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 4, paddingVertical: 10 }}>
            <Txt s={14} c="muted">
              {open ? 'Tutup rincian' : 'Lihat rincian'}
            </Txt>
            <Icon name={open ? 'chevronUp' : 'chevronDown'} size={14} color={t.muted} />
          </Pressable>
        </View>
      </ScrollView>

      <Footer>
        {ok ? (
          <Btn label="Selesai" onPress={() => nav.reset('Home')} />
        ) : (
          <>
            <Btn
              label="Coba lagi"
              onPress={() => {
                nav.reset('Home');
                nav.push('Scan');
              }}
            />
            <LinkBtn label="Pusat bantuan" onPress={() => nav.push('Bantuan')} />
          </>
        )}
      </Footer>
      <View style={{ height: Math.max(insets.bottom, 12) }} />
    </Screen>
  );
}
