import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Sparkline } from '../charts';
import { CRYPTO, CryptoId } from '../data';
import { dec, hm, jt, rp } from '../format';
import { Icon, IconName } from '../icons';
import { Avatar, Body, Bubble, Card, Header, List, Logo, Row, Screen, Txt, useToast } from '../kit';
import { useNav } from '../nav';
import { Notif, useStore } from '../store';
import { useTheme } from '../theme';

export const mask = (hide: boolean, text: string) => (hide ? 'Rp ••••••' : text);

/** Status harga: Live + jam pembaruan, sedang memuat, atau gagal (dengan tombol coba lagi). */
export function LiveChip({ onDark }: { onDark?: boolean }) {
  const t = useTheme();
  const { priceStatus, priceUpdatedAt, refreshPrices, markets } = useStore();
  const [busy, setBusy] = React.useState(false);
  const retry = async () => {
    setBusy(true);
    await refreshPrices();
    setBusy(false);
  };
  const fg = onDark ? '#fff' : t.muted;
  if (priceStatus === 'error') {
    return (
      <Pressable onPress={retry} accessibilityRole="button" accessibilityLabel="Muat ulang harga" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.red }} />
        <Txt s={12} style={{ color: fg }}>
          {markets ? 'Harga tertunda' : 'Harga gagal dimuat'} · {busy ? 'memuat…' : 'Coba lagi'}
        </Txt>
      </Pressable>
    );
  }
  if (!markets || !priceUpdatedAt) {
    return (
      <Txt s={12} style={{ color: fg }}>
        Memuat harga live…
      </Txt>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.green }} />
      <Txt s={12} style={{ color: fg }}>
        Live · {hm(new Date(priceUpdatedAt))}
      </Txt>
    </View>
  );
}

const signed = (n: number) => `${n >= 0 ? '+' : '-'}${rp(Math.abs(Math.round(n)))}`;

/** Tombol aksi bulat di kartu saldo (Top up, Beli, Konversi, Transfer). */
function Action({ icon, label, soon, onPress }: { icon: IconName; label: string; soon?: boolean; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={soon ? undefined : onPress} accessibilityRole="button" accessibilityState={{ disabled: soon }} accessibilityLabel={soon ? `${label}, segera hadir` : label} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: soon ? 'rgba(255,255,255,0.28)' : '#fff', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={22} color={soon ? '#fff' : t.primary} />
      </View>
      <View style={{ alignItems: 'center' }}>
        <Txt s={13} w="medium" c="white" style={{ opacity: soon ? 0.8 : 1 }}>
          {label}
        </Txt>
        {soon ? (
          <Txt s={11} c="white" style={{ opacity: 0.7 }}>
            Segera
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Kartu saldo ungu dipakai di Beranda dan Aset. */
export function BalanceCard({ label, total, actions }: { label: string; total: number; actions: React.ReactNode }) {
  const t = useTheme();
  const { prefs, setPref, priceReady, change24hValue, crypto } = useStore();
  const hasCrypto = crypto.BTC + crypto.ETH + crypto.USDT > 0;
  const waiting = hasCrypto && !priceReady; // total belum lengkap sebelum harga live masuk
  return (
    <View style={{ backgroundColor: t.primary, borderRadius: 26, padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Txt s={14} c="white" style={{ opacity: 0.9 }}>
          {label}
        </Txt>
        <Pressable onPress={() => setPref('hideBalance', !prefs.hideBalance)} hitSlop={10} accessibilityRole="button" accessibilityLabel={prefs.hideBalance ? 'Tampilkan saldo' : 'Sembunyikan saldo'}>
          <Icon name={prefs.hideBalance ? 'eyeOff' : 'eye'} size={18} color="#fff" />
        </Pressable>
      </View>
      <Txt s={38} w="bold" c="white" style={{ marginTop: 6, letterSpacing: -0.5 }} lines={1}>
        {waiting ? 'Rp …' : mask(prefs.hideBalance, rp(total))}
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
        {hasCrypto && priceReady ? (
          <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
            <Txt s={13} w="medium" c="white">
              {prefs.hideBalance ? 'Rp ••• 24 jam' : `${signed(change24hValue)} 24 jam`}
            </Txt>
          </View>
        ) : null}
        <LiveChip onDark />
      </View>
      <View style={{ flexDirection: 'row', marginTop: 20 }}>{actions}</View>
    </View>
  );
}

const MOVERS: CryptoId[] = ['BTC', 'ETH'];

/** kurangi titik sparkline supaya ringan digambar */
const thin = (a: number[], n = 36) => (a.length <= n ? a : Array.from({ length: n }, (_, i) => a[Math.round((i * (a.length - 1)) / (n - 1))]));

/** F: Beranda (S3) */
export function Home() {
  const nav = useNav();
  const t = useTheme();
  const toast = useToast();
  const s = useStore();
  const banks = s.connected.filter((id) => ['BCA', 'BRI', 'Mandiri', 'BNI'].includes(id));
  const wallets = s.connected.filter((id) => !['BCA', 'BRI', 'Mandiri', 'BNI'].includes(id));
  const bankTotal = banks.reduce((a, id) => a + s.balances[id], 0);
  const walletTotal = wallets.reduce((a, id) => a + s.balances[id], 0);
  const unread = s.notifs.some((n) => !n.read);
  const hide = s.prefs.hideBalance;

  return (
    <Screen bottomInset={false}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 72 }}>
          <Pressable onPress={() => nav.push('InfoAkun')} accessibilityRole="button" accessibilityLabel="Info akun">
            <Avatar name={s.user?.name ?? 'U'} size={44} />
          </Pressable>
          <Pressable onPress={() => nav.reset('Riwayat')} accessibilityRole="search" style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: t.card, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 }}>
            <Icon name="search" size={18} color={t.muted} />
            <Txt s={15} c="muted">
              Cari aset atau transaksi
            </Txt>
          </Pressable>
          <Pressable onPress={() => nav.push('Notifikasi')} accessibilityRole="button" accessibilityLabel="Notifikasi" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="bell" size={20} color={t.text} />
            {unread ? <View style={{ position: 'absolute', top: 11, right: 12, width: 9, height: 9, borderRadius: 5, backgroundColor: t.red, borderWidth: 1.5, borderColor: t.card }} /> : null}
          </Pressable>
        </View>

        <BalanceCard
          label="Total saldo"
          total={s.total}
          actions={
            <>
              <Action icon="plus" label="Top up" onPress={() => nav.push('TopUp')} />
              <Action icon="cart" label="Beli" soon />
              <Action icon="swap" label="Konversi" onPress={() => nav.push('KonversiKripto')} />
              <Action icon="arrowRight" label="Transfer" soon />
            </>
          }
        />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 }}>
          <Txt s={19} w="bold">
            Sumber dana
          </Txt>
          <Pressable onPress={() => nav.reset('Aset')} hitSlop={8}>
            <Txt s={14} w="semibold" c="primary">
              Lihat semua
            </Txt>
          </Pressable>
        </View>
        <List>
          <Row
            title="Rekening Bank"
            sub={banks.length ? `${banks[0]} ···· 4421` : 'Belum terhubung'}
            left={<View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#111114', alignItems: 'center', justifyContent: 'center' }}><Icon name="bank" size={20} color="#fff" /></View>}
            right={<Txt s={15} w="semibold">{hide ? 'Rp ••••••' : rp(bankTotal)}</Txt>}
            onPress={() => (banks.length ? nav.reset('Aset') : nav.push('Hubungkan'))}
          />
          <Row
            title="E-wallet"
            sub={wallets.length ? 'Terhubung' : 'Belum terhubung'}
            left={<Bubble icon="wallet" size={40} tone="green" color="#fff" />}
            right={<Txt s={15} w="semibold">{hide ? 'Rp ••••••' : rp(walletTotal)}</Txt>}
            onPress={() => (wallets.length ? nav.reset('Aset') : nav.push('Hubungkan'))}
          />
          <Row
            title="Aset kripto"
            sub="BTC, ETH"
            left={<Logo source={CRYPTO.BTC.logo} />}
            right={<Txt s={15} w="semibold">{!s.priceReady ? 'Rp …' : hide ? 'Rp ••••••' : rp(s.totalCrypto)}</Txt>}
            onPress={() => nav.reset('Aset')}
          />
        </List>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 }}>
          <Txt s={19} w="bold">
            Top movers
          </Txt>
          <Pressable onPress={() => nav.reset('Aset')} hitSlop={8}>
            <Txt s={14} w="semibold" c="primary">
              Lihat semua
            </Txt>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {MOVERS.map((id) => {
            const m = s.markets?.[id];
            const up = (m?.change24h ?? 0) >= 0;
            const col = up ? t.green : t.red;
            return (
              <Card key={id} onPress={() => nav.push('DetailAset', { id })} style={{ flex: 1, padding: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Logo source={CRYPTO[id].logo} size={28} />
                  <View>
                    <Txt s={15} w="semibold">
                      {CRYPTO[id].name}
                    </Txt>
                    <Txt s={12} c="muted">
                      {id}
                    </Txt>
                  </View>
                </View>
                {m ? (
                  <>
                    <View style={{ marginTop: 8, alignItems: 'center' }}>
                      <Sparkline data={thin(m.spark.length > 1 ? m.spark : [m.rate, m.rate])} color={col} width={130} height={40} />
                    </View>
                    <Txt s={16} w="semibold" style={{ marginTop: 6 }}>
                      {jt(m.rate)}
                    </Txt>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: up ? t.greenSoft : t.redSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginTop: 6 }}>
                      <Txt s={12} w="semibold" style={{ color: col }}>
                        {(up ? '+' : '-') + dec(Math.abs(m.change24h), 1)}% · 24j
                      </Txt>
                    </View>
                  </>
                ) : (
                  <View style={{ marginTop: 14, gap: 8 }}>
                    <View style={{ height: 40, borderRadius: 10, backgroundColor: t.chip }} />
                    <View style={{ height: 18, width: '70%', borderRadius: 6, backgroundColor: t.chip }} />
                    <Txt s={12} c="muted">
                      {s.priceStatus === 'error' ? 'Harga gagal dimuat' : 'Memuat…'}
                    </Txt>
                  </View>
                )}
              </Card>
            );
          })}
        </View>

        <Txt s={19} w="bold" style={{ marginTop: 24, marginBottom: 12 }}>
          Pelajari untukmu
        </Txt>
        <Card onPress={() => toast('Artikel segera hadir')} style={{ padding: 0, overflow: 'hidden' }}>
          <View style={{ height: 150, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={200} height={130} viewBox="0 0 200 130">
              <Rect x={72} y={6} width={56} height={118} rx={12} fill={t.card} stroke={t.text} strokeWidth={3} />
              <Circle cx={100} cy={52} r={16} fill="none" stroke={t.text} strokeWidth={3} />
              <Path d="M95 45h7a3.5 3.5 0 0 1 0 7h-7zm0 7h8a3.5 3.5 0 0 1 0 7h-8z" fill={t.text} />
              <Rect x={84} y={84} width={32} height={8} rx={4} fill={t.text} />
              <Path d="M36 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={t.text} />
              <Path d="M166 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={t.text} />
              <Path d="M160 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={t.text} />
            </Svg>
          </View>
          <View style={{ padding: 16 }}>
            <Txt s={17} w="semibold">
              Mulai dari Bitcoin
            </Txt>
            <Txt s={13} c="muted" style={{ marginTop: 4 }}>
              Pahami dasar kripto dan biaya konversi sebelum bayar. Cukup 1 menit baca.
            </Txt>
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

/* ───────── H2: Notifikasi ───────── */
const KIND: Record<Notif['kind'], { icon: IconName; tone: 'green' | 'red' | 'primary' }> = {
  ok: { icon: 'check', tone: 'green' },
  fail: { icon: 'alert', tone: 'red' },
  price: { icon: 'trendUp', tone: 'primary' },
  verify: { icon: 'shield', tone: 'primary' },
};

function dayLabel(ms: number): string {
  const d = new Date(ms);
  const now = new Date();
  const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (same(d, now)) return 'Hari ini';
  if (same(d, y)) return 'Kemarin';
  return `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()]} ${d.getFullYear()}`;
}

export function Notifikasi() {
  const nav = useNav();
  const t = useTheme();
  const { notifs, markAllRead, txs, verification } = useStore();
  const groups: { label: string; items: Notif[] }[] = [];
  [...notifs].sort((a, b) => b.time - a.time).forEach((n) => {
    const label = dayLabel(n.time);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(n);
    else groups.push({ label, items: [n] });
  });

  const open = (n: Notif) => {
    if (n.txId) {
      const tx = txs.find((x) => x.id === n.txId);
      if (tx) return nav.push('DetailTransaksi', { id: tx.id });
    }
    if (n.kind === 'verify') return verification === 'none' ? nav.push('VerifikasiIntro') : nav.push('InfoAkun');
    if (n.kind === 'price') return nav.push('DetailAset', { id: 'BTC' });
  };

  return (
    <Screen>
      <Header
        title="Notifikasi"
        right={
          notifs.some((n) => !n.read) ? (
            <Pressable onPress={markAllRead} hitSlop={8}>
              <Txt s={14} w="semibold" c="primary">
                Tandai dibaca
              </Txt>
            </Pressable>
          ) : null
        }
      />
      <Body>
        {groups.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Bubble icon="bell" size={64} />
            <Txt s={18} w="semibold" style={{ marginTop: 16 }}>
              Belum ada notifikasi
            </Txt>
            <Txt c="muted" align="center" style={{ marginTop: 6 }}>
              Info pembayaran dan akun kamu muncul di sini.
            </Txt>
          </View>
        ) : (
          groups.map((g) => (
            <View key={g.label}>
              <Txt s={14} w="medium" c="muted" style={{ marginTop: 18, marginBottom: 8 }}>
                {g.label}
              </Txt>
              <List>
                {g.items.map((n) => (
                  <Row
                    key={n.id}
                    title={n.title}
                    sub={n.body}
                    left={<View style={{ alignSelf: 'flex-start', marginTop: 4 }}><Bubble icon={KIND[n.kind].icon} tone={KIND[n.kind].tone} size={40} /></View>}
                    right={
                      <View style={{ alignItems: 'flex-end', alignSelf: 'flex-start', marginTop: 6, gap: 6 }}>
                        {!n.read ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.primary }} /> : <View style={{ height: 8 }} />}
                        <Txt s={12} c="muted">
                          {hm(new Date(n.time))}
                        </Txt>
                      </View>
                    }
                    onPress={() => open(n)}
                    style={{ alignItems: 'flex-start' }}
                  />
                ))}
              </List>
            </View>
          ))
        )}
      </Body>
    </Screen>
  );
}
