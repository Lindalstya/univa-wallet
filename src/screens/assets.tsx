import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ACCOUNTS, CRYPTO, CryptoId } from '../data';
import { dec, rp } from '../format';
import { Icon, IconName } from '../icons';
import { Avatar, Bubble, Card, IconDisc, List, Logo, Row, Screen, Txt } from '../kit';
import { useNav } from '../nav';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { BalanceCard, LiveChip, mask } from './home';

function Action({ icon, label, soon, onPress }: { icon: IconName; label: string; soon?: boolean; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={soon ? undefined : onPress} accessibilityRole="button" accessibilityState={{ disabled: soon }} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: soon ? 'rgba(255,255,255,0.28)' : '#fff', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={22} color={soon ? '#fff' : t.primary} />
      </View>
      <View style={{ alignItems: 'center' }}>
        <Txt s={13} w="medium" c="white">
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

/** S13: Aset — semua aset */
export function Aset() {
  const nav = useNav();
  const t = useTheme();
  const s = useStore();
  const hide = s.prefs.hideBalance;
  const ids = (Object.keys(CRYPTO) as CryptoId[]).sort((a, b) => s.cryptoValue(b) - s.cryptoValue(a));
  const accounts = ACCOUNTS.filter((a) => s.connected.includes(a.id));

  return (
    <Screen bottomInset={false}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 72 }}>
          <Pressable onPress={() => nav.push('InfoAkun')} accessibilityRole="button" accessibilityLabel="Info akun">
            <Avatar name={s.user?.name ?? 'U'} size={44} />
          </Pressable>
          <Pressable onPress={() => nav.reset('Riwayat')} style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: t.card, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 }}>
            <Icon name="search" size={18} color={t.muted} />
            <Txt s={15} c="muted">
              Cari aset atau transaksi
            </Txt>
          </Pressable>
          <Pressable onPress={() => nav.push('Scan')} accessibilityRole="button" accessibilityLabel="Scan QRIS" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="scan" size={20} color={t.text} />
          </Pressable>
        </View>

        <BalanceCard
          label="Total semua aset"
          total={s.total}
          actions={
            <>
              <Action icon="plus" label="Top up" onPress={() => nav.push('TopUp')} />
              <Action icon="cart" label="Beli" soon />
              <Action icon="swap" label="Konversi" onPress={() => nav.push('KonversiKripto')} />
            </>
          }
        />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 10 }}>
          <Txt s={19} w="bold">
            Rekening & e-wallet
          </Txt>
          <Pressable onPress={() => nav.push('Hubungkan')} hitSlop={8} accessibilityRole="button">
            <Txt s={14} w="semibold" c="primary">
              + Hubungkan
            </Txt>
          </Pressable>
        </View>
        {accounts.length === 0 ? (
          <Card onPress={() => nav.push('Hubungkan')} style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Bubble icon="bank" size={48} />
            <Txt s={16} w="semibold" style={{ marginTop: 10 }}>
              Belum ada akun terhubung
            </Txt>
            <Txt s={13} c="muted" align="center" style={{ marginTop: 4 }}>
              Hubungkan bank atau e-wallet untuk mulai bayar QRIS.
            </Txt>
          </Card>
        ) : (
          <List>
            {accounts.map((a) => (
              <Row
                key={a.id}
                title={a.id}
                sub={a.kind === 'bank' ? `Rekening ···· ${a.mask?.slice(-4)}` : 'Saldo terhubung'}
                left={a.logo ? <Logo source={a.logo} /> : <IconDisc icon="bank" bg="#111114" />}
                right={<Txt s={15} w="semibold">{mask(hide, rp(s.balances[a.id]))}</Txt>}
                onPress={() => nav.push('DetailAkun', { id: a.id })}
              />
            ))}
          </List>
        )}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 10 }}>
          <Txt s={19} w="bold">
            Kripto
          </Txt>
          <Txt s={14} c="muted">
            ≈ {!s.priceReady ? 'Rp …' : mask(hide, rp(s.totalCrypto))}
          </Txt>
        </View>
        <List>
          {ids.map((id) => (
            <Row
              key={id}
              title={id}
              sub={CRYPTO[id].name}
              left={<Logo source={CRYPTO[id].logo} />}
              right={
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt s={15} w="semibold">
                    {hide ? '••••' : `${dec(s.crypto[id], id === 'USDT' ? 2 : id === 'ETH' ? 4 : 6)} ${id}`}
                  </Txt>
                  <Txt s={12} c="muted">
                    ≈ {!s.priceReady ? '…' : mask(hide, rp(s.cryptoValue(id)))}
                  </Txt>
                </View>
              }
              onPress={() => nav.push('DetailAset', { id })}
            />
          ))}
        </List>
      </ScrollView>
    </Screen>
  );
}

