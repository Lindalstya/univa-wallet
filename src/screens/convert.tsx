import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { ACCOUNTS, AccountId, CRYPTO, CryptoId, FEE, MIN_CONVERT } from '../data';
import { dec, rp } from '../format';
import { Icon } from '../icons';
import { Banner, Btn, Bubble, Body, Footer, Header, IconDisc, LinkBtn, Logo, Screen, Sheet, Txt } from '../kit';
import { useNav, useRoute } from '../nav';
import { useStore } from '../store';
import { fonts, useTheme } from '../theme';
import { LiveChip } from './home';
import { QuoteView, TopUpParams } from './pay';

const CRYPTOS: CryptoId[] = ['BTC', 'ETH', 'USDT'];

/** "0,5" / "0.5" -> 0.5 */
const parse = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

/** Konversi: tampilan swap, kripto di atas, rupiah di bawah. */
export function KonversiKripto() {
  const nav = useNav();
  const t = useTheme();
  const s = useStore();
  const { params } = useRoute<{ asset?: CryptoId; dest?: AccountId } | undefined>();
  const accounts = ACCOUNTS.filter((a) => s.connected.includes(a.id)).sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'bank' ? -1 : 1));
  const [asset, setAsset] = useState<CryptoId>(params?.asset ?? s.selectedAsset);
  const [dest, setDest] = useState<AccountId | null>(params?.dest && s.connected.includes(params.dest) ? params.dest : (accounts[0]?.id ?? null));
  const [text, setText] = useState('');
  const [pick, setPick] = useState<'asset' | 'dest' | null>(null);

  const c = CRYPTO[asset];
  const held = s.crypto[asset];
  const rate = s.markets?.[asset].rate ?? 0;
  const amt = parse(text);
  const receive = rate > 0 ? Math.max(0, Math.floor(amt * rate - FEE)) : 0;
  const acc = ACCOUNTS.find((a) => a.id === dest);
  const isWallet = acc?.kind === 'ewallet';
  const room = dest && isWallet ? s.ewalletLimit - s.balances[dest] : Infinity;

  let error: string | null = null;
  if (s.priceReady && amt > 0) {
    if (amt > held + 1e-12) error = `Saldo ${asset} tidak cukup`;
    else if (receive < MIN_CONVERT) error = `Minimum konversi ${rp(MIN_CONVERT)}`;
    else if (receive > room) error = `Melebihi batas saldo ${dest}. Sisa ruang ${rp(Math.max(0, room))}`;
  }
  const ok = s.priceReady && !!dest && amt > 0 && !error;

  const setFraction = (f: number) => {
    const v = f === 1 ? held : Math.floor(held * f * 10 ** c.decimals) / 10 ** c.decimals;
    setText(v ? String(v).replace('.', ',') : '');
  };
  const onText = (v: string) => {
    const clean = v.replace(/[^0-9.,]/g, '').replace('.', ',');
    const [i, ...rest] = clean.split(',');
    setText(rest.length ? `${i},${rest.join('').slice(0, c.decimals)}` : i);
  };

  const pill = (label: string, logo: React.ReactNode, onPress: () => void, a11y: string) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={{ flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.chip, borderRadius: 24, paddingLeft: 6, paddingRight: 12, height: 44 }}>
      {logo}
      <Txt s={16} w="semibold">
        {label}
      </Txt>
      <Icon name="chevronDown" size={16} color={t.muted} />
    </Pressable>
  );

  return (
    <Screen>
      <Header title="Konversi" right={<LiveChip />} />
      <Body>
        {/* DARI */}
        <View style={{ backgroundColor: t.card, borderRadius: 24, padding: 18 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt s={14} c="muted">
              Dari
            </Txt>
            <Txt s={13} c="muted">
              Saldo {dec(held, c.decimals)} {asset}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <TextInput
              value={text}
              onChangeText={onText}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={t.muted}
              accessibilityLabel={`Jumlah ${asset} yang ditukar`}
              style={{ flex: 1, minWidth: 0, width: '100%', fontFamily: fonts.bold, fontSize: 30, color: t.text, padding: 0, outlineStyle: 'none' } as object}
            />
            {pill(asset, <Logo source={c.logo} size={32} />, () => setPick('asset'), 'Pilih kripto')}
          </View>
          <Txt s={13} c="muted" style={{ marginTop: 6 }}>
            ≈ {s.priceReady ? rp(Math.round(amt * rate)) : 'Rp …'}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            {[
              ['25%', 0.25],
              ['50%', 0.5],
              ['75%', 0.75],
              ['Maks', 1],
            ].map(([label, f]) => (
              <Pressable key={label as string} onPress={() => setFraction(f as number)} accessibilityRole="button" style={{ flex: 1, height: 34, borderRadius: 17, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}>
                <Txt s={13} w="semibold" c="primary">
                  {label as string}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>

        {/* tombol swap di tengah */}
        <View style={{ alignItems: 'center', height: 0, zIndex: 2 }}>
          <View style={{ position: 'absolute', top: -22, width: 44, height: 44, borderRadius: 22, backgroundColor: t.primary, borderWidth: 4, borderColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="swap" size={18} color="#fff" />
          </View>
        </View>

        {/* KE */}
        <View style={{ backgroundColor: t.card, borderRadius: 24, padding: 18, marginTop: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt s={14} c="muted">
              Ke
            </Txt>
            {acc ? (
              <Txt s={13} c="muted">
                Saldo {rp(s.balances[acc.id])}
              </Txt>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <Txt s={26} w="bold" c={receive > 0 ? 'text' : 'muted'} style={{ flex: 1, minWidth: 0 }} lines={1}>
              {receive > 0 ? rp(receive) : 'Rp 0'}
            </Txt>
            {acc ? (
              pill(acc.kind === 'bank' ? acc.id : acc.id, acc.logo ? <Logo source={acc.logo} size={32} /> : <IconDisc icon="bank" bg="#111114" size={32} />, () => setPick('dest'), 'Pilih tujuan')
            ) : (
              <Btn label="Hubungkan" small onPress={() => nav.push('Hubungkan')} />
            )}
          </View>
          <Txt s={13} c="muted" style={{ marginTop: 6 }}>
            {acc ? (acc.kind === 'bank' ? acc.mask : 'E-wallet') : 'Belum ada rekening atau e-wallet terhubung'}
          </Txt>
        </View>

        {/* kurs */}
        <View style={{ marginTop: 14, paddingHorizontal: 4, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt s={13} c="muted">
              Kurs
            </Txt>
            <Txt s={13} w="medium">
              {s.priceReady ? `1 ${asset} ≈ ${rp(rate)}` : 'Memuat…'}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt s={13} c="muted">
              Biaya konversi
            </Txt>
            <Txt s={13} w="medium">
              {rp(FEE)}
            </Txt>
          </View>
        </View>

        {error ? (
          <Txt s={13} c="red" style={{ marginTop: 12 }}>
            {error}
          </Txt>
        ) : null}
        <View style={{ marginTop: 16 }}>
          <Banner>Kurs final dikunci 30 detik di langkah berikutnya. Konversi diproses mitra berlisensi.</Banner>
        </View>
      </Body>
      <Footer>
        <Btn
          label={s.priceReady ? 'Lihat kurs dan biaya' : 'Memuat harga…'}
          disabled={!ok}
          onPress={() => dest && nav.push('KonversiLihat', { amount: receive, asset, dest })}
        />
        <LinkBtn label="Batal" onPress={nav.pop} />
      </Footer>

      <Sheet visible={pick === 'asset'} onClose={() => setPick(null)}>
        <Txt s={18} w="bold" style={{ marginBottom: 10 }}>
          Pilih kripto
        </Txt>
        {CRYPTOS.map((id) => (
          <Pressable
            key={id}
            onPress={() => {
              setAsset(id);
              setText('');
              setPick(null);
            }}
            accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
          >
            <Logo source={CRYPTO[id].logo} />
            <View style={{ flex: 1 }}>
              <Txt s={16} w="semibold">
                {id}
              </Txt>
              <Txt s={13} c="muted">
                {dec(s.crypto[id], CRYPTO[id].decimals)} {id}
              </Txt>
            </View>
            <Txt s={14} c="muted">
              {s.priceReady ? rp(s.cryptoValue(id)) : '…'}
            </Txt>
            {id === asset ? <Bubble icon="check" size={26} /> : null}
          </Pressable>
        ))}
      </Sheet>

      <Sheet visible={pick === 'dest'} onClose={() => setPick(null)}>
        <Txt s={18} w="bold" style={{ marginBottom: 10 }}>
          Rupiah masuk ke
        </Txt>
        {accounts.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => {
              setDest(a.id);
              setPick(null);
            }}
            accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
          >
            {a.logo ? <Logo source={a.logo} /> : <IconDisc icon="bank" bg="#111114" />}
            <View style={{ flex: 1 }}>
              <Txt s={16} w="semibold">
                {a.kind === 'bank' ? `Rekening ${a.id}` : a.id}
              </Txt>
              <Txt s={13} c="muted">
                {a.kind === 'bank' ? a.mask : 'E-wallet'}
              </Txt>
            </View>
            <Txt s={14} c="muted">
              {rp(s.balances[a.id])}
            </Txt>
            {a.id === dest ? <Bubble icon="check" size={26} /> : null}
          </Pressable>
        ))}
      </Sheet>
    </Screen>
  );
}

export function KonversiLihat() {
  const nav = useNav();
  const store = useStore();
  const { params } = useRoute<TopUpParams>();
  const dest = params.dest as AccountId;
  const bank = ACCOUNTS.find((a) => a.id === dest)?.kind === 'bank';
  return (
    <QuoteView
      title="Kurs konversi"
      asset={params.asset}
      amount={params.amount}
      headLabel={`Rupiah masuk ke ${bank ? `rekening ${dest}` : dest}`}
      headAmount={params.amount}
      headSub={`Konversi dari ${params.asset}`}
      resultLabel="Rupiah diterima"
      agreeLabel="Setuju dan konversi"
      backLabel="Ubah nominal"
      onAgree={(rate, lockedAt) => {
        if (store.prefs.pinPerTx) return nav.push('KonfirmasiPin', { kind: 'convert', ...params, rate, lockedAt });
        const tx = store.convert(params.amount, params.asset, dest, rate);
        nav.reset('Home');
        nav.push('DetailTransaksi', { id: tx.id, fromPay: true });
      }}
    />
  );
}
