import React, { useState } from 'react';
import { Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Tx } from '../data';
import { dateTimeShort, rp } from '../format';
import { Icon } from '../icons';
import { Badge, Btn, Card, Chip, Screen, Segmented, Sheet, Txt } from '../kit';
import { useNav } from '../nav';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';

const TABS = ['Semua', 'Bayar', 'Top up', 'Konversi'];
const KIND_OF: Record<string, Tx['kind']> = { Bayar: 'pay', 'Top up': 'topup', Konversi: 'convert' };
type StatusFilter = 'Semua' | 'Berhasil' | 'Gagal';

function Label({ children }: { children: string }) {
  return (
    <Txt s={11} w="semibold" c="muted" style={{ letterSpacing: 0.6, marginTop: 10 }}>
      {children.toUpperCase()}
    </Txt>
  );
}

function TxCard({ tx }: { tx: Tx }) {
  const nav = useNav();
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const asset = tx.cryptoLabel?.split(' ')[1];
  const incoming = tx.kind !== 'pay';
  const sign = incoming ? '+' : '-';
  const ok = tx.status === 'ok';
  const color = incoming && ok ? t.green : t.text;
  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 }}>
        <Pressable onPress={() => setOpen((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Txt s={19} w="bold" style={{ color }}>
              {sign}
              {rp(tx.amount)}
            </Txt>
            <Badge label={ok ? 'Berhasil' : 'Gagal'} tone={ok ? 'green' : 'red'} />
          </View>
          <Txt s={13} c="muted" style={{ marginTop: 2 }}>
            {tx.kind === 'pay' ? `${tx.title} · QRIS` : `${tx.title} · dari ${asset ?? 'kripto'}`}
          </Txt>
        </Pressable>
        <Pressable onPress={() => nav.push('DetailTransaksi', { id: tx.id })} hitSlop={10} accessibilityRole="button" accessibilityLabel="Lihat detail">
          <Icon name="doc" size={20} color={t.muted} />
        </Pressable>
        <Pressable onPress={() => setOpen((v) => !v)} hitSlop={10} accessibilityRole="button" accessibilityLabel={open ? 'Tutup' : 'Buka'}>
          <Icon name={open ? 'chevronUp' : 'chevronDown'} size={18} color={t.text} />
        </Pressable>
      </View>
      {open ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, borderTopWidth: 1, borderTopColor: t.border }}>
          <Label>ID transaksi</Label>
          <Txt s={15} w="medium">
            {tx.id}
          </Txt>
          <Label>Sumber dana</Label>
          <Txt s={15} w="medium">
            {tx.cryptoLabel ? `${tx.source} · ${tx.cryptoLabel}` : tx.source}
          </Txt>
          {tx.rate ? (
            <>
              <Label>Kurs</Label>
              <Txt s={15} w="medium">
                1 {asset} = {rp(tx.rate)}
              </Txt>
            </>
          ) : null}
          {tx.reason ? (
            <>
              <Label>Alasan</Label>
              <Txt s={15} w="medium" c="red">
                {tx.reason}
              </Txt>
            </>
          ) : null}
          <Label>Waktu</Label>
          <Txt s={15} w="medium">
            {dateTimeShort(new Date(tx.time))}
          </Txt>
        </View>
      ) : null}
    </Card>
  );
}

/** S11 + X4: Riwayat transaksi */
export function Riwayat() {
  const t = useTheme();
  const { txs } = useStore();
  const [tab, setTab] = useState('Semua');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusFilter>('Semua');
  const [filter, setFilter] = useState(false);

  const list = txs
    .filter((x) => tab === 'Semua' || x.kind === KIND_OF[tab])
    .filter((x) => status === 'Semua' || (status === 'Berhasil' ? x.status === 'ok' : x.status === 'fail'))
    .filter((x) => x.title.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.time - a.time);
  const filtered = q.trim() !== '' || status !== 'Semua' || tab !== 'Semua';

  return (
    <Screen bottomInset={false}>
      <View style={{ paddingHorizontal: 24 }}>
        <Txt s={32} w="bold" style={{ marginTop: 16, marginBottom: 14, letterSpacing: -0.4 }}>
          Riwayat
        </Txt>
        <Segmented options={TABS} value={tab} onChange={setTab} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <View style={{ flex: 1, height: 46, borderRadius: 16, backgroundColor: t.card, borderWidth: 1, borderColor: t.border, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 }}>
            <Icon name="search" size={18} color={t.muted} />
            <TextInput value={q} onChangeText={setQ} placeholder="Cari transaksi" placeholderTextColor={t.muted} accessibilityLabel="Cari transaksi" style={{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: t.text, padding: 0, outlineStyle: 'none' } as object} />
          </View>
          <Pressable onPress={() => setFilter(true)} accessibilityRole="button" style={{ height: 46, borderRadius: 16, backgroundColor: t.card, borderWidth: status === 'Semua' ? 1 : 2, borderColor: status === 'Semua' ? t.border : t.primary, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14 }}>
            <Icon name="filter" size={16} color={t.text} />
            <Txt s={15} w="medium">
              Filter
            </Txt>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 14, paddingBottom: 140, gap: 12 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {list.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Image source={require('../../assets/riwayat-kosong.png')} style={{ width: 160, height: 136 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Txt s={20} w="bold" style={{ marginTop: 20 }}>
              {filtered ? 'Tidak ada hasil' : 'Belum ada transaksi'}
            </Txt>
            <Txt c="muted" align="center" style={{ marginTop: 8, paddingHorizontal: 16 }}>
              {filtered ? 'Coba ubah kata kunci atau filter.' : 'Pembayaran QRIS, top up, dan konversi kripto kamu bakal muncul di sini.'}
            </Txt>
          </View>
        ) : (
          list.map((x) => <TxCard key={x.id} tx={x} />)
        )}
      </ScrollView>

      <Sheet visible={filter} onClose={() => setFilter(false)}>
        <Txt s={18} w="bold" style={{ marginBottom: 12 }}>
          Filter status
        </Txt>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
          {(['Semua', 'Berhasil', 'Gagal'] as StatusFilter[]).map((s) => (
            <Chip key={s} label={s} selected={status === s} onPress={() => setStatus(s)} />
          ))}
        </View>
        <Btn label="Terapkan" onPress={() => setFilter(false)} />
      </Sheet>
    </Screen>
  );
}
