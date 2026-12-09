import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { ACCOUNTS, CRYPTO, CryptoId, MIN_TOPUP, SOON } from '../data';
import { group, rp } from '../format';
import { Icon } from '../icons';
import { Badge, Banner, Body, Btn, Bubble, Card, Chip, Footer, Header, LinkBtn, Logo, Screen, Sheet, Txt } from '../kit';
import { useNav, useRoute } from '../nav';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { QuoteView, TopUpParams } from './pay';

type Dest = TopUpParams['dest'];
const WALLETS = ACCOUNTS.filter((a) => a.kind === 'ewallet');

/* ───────── S9: Pilih aset kripto ───────── */
export function PilihAset() {
  const nav = useNav();
  const t = useTheme();
  const store = useStore();
  const pick = (id: CryptoId) => {
    store.setSelectedAsset(id);
    nav.pop();
  };
  return (
    <Screen>
      <Header />
      <Body>
        <View style={{ marginTop: 4, marginBottom: 18 }}>
          <Txt s={30} w="bold" style={{ letterSpacing: -0.4 }}>
            Pilih aset kripto
          </Txt>
          <Txt c="muted" style={{ marginTop: 10 }}>
            Pilih kripto yang akan dikonversi ke rupiah. Kurs dan biaya tampil sebelum kamu menyetujui.
          </Txt>
        </View>
        <View style={{ gap: 12 }}>
          {(Object.keys(CRYPTO) as CryptoId[]).map((id) => {
            const on = store.selectedAsset === id;
            return (
              <Pressable
                key={id}
                onPress={() => pick(id)}
                accessibilityRole="button"
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 20, backgroundColor: t.chip, borderWidth: on ? 2 : 0, borderColor: t.primary, opacity: pressed ? 0.8 : 1 })}
              >
                <Logo source={CRYPTO[id].logo} size={44} />
                <View style={{ flex: 1 }}>
                  <Txt s={17} w="semibold">
                    {CRYPTO[id].name}
                  </Txt>
                  <Txt s={13} c="muted">
                    {id}
                  </Txt>
                </View>
                <Txt s={15} w="medium">
                  {store.priceReady ? rp(store.cryptoValue(id)) : '…'}
                </Txt>
                <Icon name="chevronRight" size={18} color={t.muted} />
              </Pressable>
            );
          })}
          {SOON.map((c) => (
            <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 20, backgroundColor: t.chip, opacity: 0.5 }}>
              <Logo source={c.logo} size={44} />
              <View style={{ flex: 1 }}>
                <Txt s={17} w="semibold">
                  {c.name}
                </Txt>
                <Txt s={13} c="muted">
                  {c.id}
                </Txt>
              </View>
              <Badge label="Segera hadir" />
            </View>
          ))}
        </View>
      </Body>
    </Screen>
  );
}

/* ───────── T1: Top up e-wallet ───────── */
export function TopUp() {
  const nav = useNav();
  const t = useTheme();
  const store = useStore();
  const { params } = useRoute<{ amount?: number; dest?: Dest } | undefined>();
  const [amount, setAmount] = useState<number>(params?.amount ?? 100_000);
  const [dest, setDest] = useState<Dest>((params?.dest as Dest) ?? 'GoPay');
  const [pickDest, setPickDest] = useState(false);
  const asset = store.selectedAsset;
  const q = store.quote(amount, asset);
  const value = store.cryptoValue(asset);
  const tooLow = amount < MIN_TOPUP;
  const ready = store.priceReady;
  const short = ready && !tooLow && value < q.total;
  const limit = store.ewalletLimit;
  const room = limit - (store.connected.includes(dest) ? store.balances[dest] : 0);
  const overLimit = amount > room;
  const destAcc = ACCOUNTS.find((a) => a.id === dest)!;
  const balance = store.connected.includes(dest) ? store.balances[dest] : 0;

  return (
    <Screen>
      <Header title="Top up e-wallet" />
      <Body>
        <Card onPress={() => setPickDest(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Logo source={destAcc.logo} size={44} />
          <View style={{ flex: 1 }}>
            <Txt s={12} c="muted">
              Top up ke
            </Txt>
            <Txt s={17} w="semibold">
              {dest}
            </Txt>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt s={12} c="muted">
              Saldo sekarang
            </Txt>
            <Txt s={15} w="semibold">
              {rp(balance)}
            </Txt>
          </View>
          <Icon name="chevronDown" size={16} color={t.muted} />
        </Card>

        <Card style={{ marginTop: 14, padding: 18 }}>
          <Txt s={13} c="muted">
            Nominal top up
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
            <Txt s={32} w="bold" style={{ marginRight: 8 }}>
              Rp
            </Txt>
            <TextInput
              value={amount ? group(amount) : ''}
              onChangeText={(s) => setAmount(Number(s.replace(/\D/g, '').slice(0, 9)) || 0)}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={t.muted}
              accessibilityLabel="Nominal top up"
              style={{ flex: 1, fontFamily: fonts.bold, fontSize: 32, color: t.text, padding: 0, outlineStyle: 'none' } as object}
            />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {[50_000, 100_000, 200_000, 500_000].map((n) => (
              <Chip key={n} label={group(n)} selected={amount === n} onPress={() => setAmount(n)} />
            ))}
          </View>
          <Txt s={13} c={tooLow || overLimit ? 'red' : 'muted'} style={{ marginTop: 12 }}>
            {overLimit ? `Melebihi batas saldo ${dest}. Sisa ruang ${rp(Math.max(0, room))}.` : `Minimum ${rp(MIN_TOPUP)}`}
          </Txt>
        </Card>

        <Txt s={14} w="medium" c="muted" style={{ marginTop: 20, marginBottom: 8 }}>
          Sumber dana
        </Txt>
        <Pressable
          onPress={() => nav.push('PilihAset', { mode: 'pick' })}
          accessibilityRole="button"
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: t.card, borderWidth: 2, borderColor: short ? t.red : t.primary }}
        >
          <Logo source={CRYPTO[asset].logo} size={44} />
          <View style={{ flex: 1 }}>
            <Txt s={16} w="semibold">
              Aset kripto ({asset})
            </Txt>
            <Txt s={13} c={short ? 'red' : 'muted'}>
              {!ready ? 'Memuat harga live…' : short ? `Saldo ${rp(value)} tidak cukup` : `Saldo ${rp(value)}`}
            </Txt>
          </View>
          <Txt s={14} w="semibold" c="primary">
            Ganti
          </Txt>
        </Pressable>

        <View style={{ marginTop: 16 }}>
          <Banner>Kripto dikonversi ke rupiah lewat mitra berlisensi. Kurs dan biaya tampil di langkah berikutnya.</Banner>
        </View>
      </Body>
      <Footer>
        <Btn label={ready ? 'Lihat kurs dan biaya' : 'Memuat harga…'} disabled={!ready || tooLow || short || overLimit} onPress={() => nav.push('TopUpKonversi', { amount, asset, dest })} />
        <LinkBtn label="Batal" onPress={nav.pop} />
      </Footer>

      <Sheet visible={pickDest} onClose={() => setPickDest(false)}>
        <Txt s={18} w="bold" style={{ marginBottom: 10 }}>
          Top up ke
        </Txt>
        {WALLETS.map((w) => (
          <Pressable
            key={w.id}
            onPress={() => {
              setDest(w.id as Dest);
              setPickDest(false);
            }}
            accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
          >
            <Logo source={w.logo} />
            <Txt s={16} w="medium" style={{ flex: 1 }}>
              {w.label}
            </Txt>
            {w.id === dest ? <Bubble icon="check" size={28} /> : null}
          </Pressable>
        ))}
      </Sheet>
    </Screen>
  );
}

/* ───────── T2: Konversi top up ───────── */
export function TopUpKonversi() {
  const nav = useNav();
  const store = useStore();
  const { params } = useRoute<TopUpParams>();
  return (
    <QuoteView
      title="Kurs top up"
      asset={params.asset}
      amount={params.amount}
      headLabel={`Saldo masuk ke ${params.dest}`}
      headAmount={params.amount}
      headSub={`Top up dari aset kripto (${params.asset})`}
      resultLabel="Saldo masuk"
      agreeLabel="Setuju dan top up"
      backLabel="Ubah nominal"
      onAgree={(rate, lockedAt) => {
        if (store.prefs.pinPerTx) return nav.push('KonfirmasiPin', { kind: 'topup', ...params, rate, lockedAt });
        const tx = store.topUp(params.amount, params.asset, params.dest, rate);
        nav.reset('Home');
        nav.push('DetailTransaksi', { id: tx.id, fromPay: true });
      }}
    />
  );
}
