import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ACCOUNTS, AccountId, EWALLET_LIMIT } from '../data';
import { dateTimeShort, rp } from '../format';
import { Banner, Btn, Bubble, Card, Footer, Header, IconDisc, List, Logo, Row, Screen, Sheet, Txt, useToast } from '../kit';
import { useNav, useRoute } from '../nav';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { mask } from './home';

/** Detail rekening bank / e-wallet: saldo, batas, aksi yang sesuai jenis akun, dan transaksi terkait. */
export function DetailAkun() {
  const nav = useNav();
  const t = useTheme();
  const toast = useToast();
  const s = useStore();
  const { params } = useRoute<{ id: AccountId }>();
  const acc = ACCOUNTS.find((a) => a.id === params.id);
  const [confirm, setConfirm] = useState(false);
  if (!acc) return <Screen>{null}</Screen>;

  const bank = acc.kind === 'bank';
  const hide = s.prefs.hideBalance;
  const balance = s.balances[acc.id] ?? 0;
  const limit = s.ewalletLimit;
  const room = Math.max(0, limit - balance);
  const used = Math.min(1, balance / limit);
  const related = s.txs.filter((x) => x.kind !== 'pay' && x.title.includes(acc.id)).sort((a, b) => b.time - a.time);

  return (
    <Screen>
      <Header title={bank ? `Rekening ${acc.id}` : acc.id} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Card style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {acc.logo ? <Logo source={acc.logo} size={44} /> : <IconDisc icon="bank" bg="#111114" />}
            <View style={{ flex: 1 }}>
              <Txt s={17} w="semibold">
                {bank ? `Bank ${acc.id}` : acc.id}
              </Txt>
              <Txt s={13} c="muted">
                {bank ? acc.mask : 'E-wallet terhubung'}
              </Txt>
            </View>
          </View>
          <Txt s={13} c="muted" style={{ marginTop: 18 }}>
            {bank ? 'Saldo rekening' : 'Saldo e-wallet'}
          </Txt>
          <Txt s={34} w="bold" style={{ letterSpacing: -0.5 }}>
            {mask(hide, rp(balance))}
          </Txt>

          {bank ? (
            <Txt s={13} c="muted" style={{ marginTop: 10 }}>
              Pemilik rekening: {s.user?.name}
            </Txt>
          ) : (
            <View style={{ marginTop: 14 }}>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: t.chip, overflow: 'hidden' }}>
                <View style={{ height: 8, width: `${Math.max(2, used * 100)}%`, backgroundColor: used > 0.85 ? t.red : t.primary, borderRadius: 4 }} />
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Txt s={12} c="muted">
                  Batas saldo {rp(limit)}
                </Txt>
                <Txt s={12} w="medium">
                  Sisa top up {hide ? 'Rp ••••' : rp(room)}
                </Txt>
              </View>
            </View>
          )}
        </Card>

        {!bank && s.verification !== 'verified' ? (
          <View style={{ marginTop: 12 }}>
            <Banner icon="shield">Batas saldo naik jadi {rp(EWALLET_LIMIT.verified)} setelah akun UNIVA terverifikasi.</Banner>
          </View>
        ) : null}

        <Txt s={19} w="bold" style={{ marginTop: 22, marginBottom: 10 }}>
          Transaksi terkait
        </Txt>
        {related.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
            <Bubble icon="clock" size={44} />
            <Txt c="muted" align="center" style={{ marginTop: 10 }}>
              {bank ? 'Belum ada konversi ke rekening ini.' : 'Belum ada top up atau konversi ke e-wallet ini.'}
            </Txt>
          </Card>
        ) : (
          <List>
            {related.map((x) => (
              <Row
                key={x.id}
                title={x.kind === 'convert' ? 'Konversi kripto' : 'Top up'}
                sub={dateTimeShort(new Date(x.time))}
                right={
                  <Txt s={15} w="semibold" style={{ color: t.green }}>
                    +{rp(x.amount)}
                  </Txt>
                }
                onPress={() => nav.push('DetailTransaksi', { id: x.id })}
              />
            ))}
          </List>
        )}

        <Pressable onPress={() => setConfirm(true)} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 24, padding: 8 }}>
          <Txt s={14} w="semibold" c="red">
            Putuskan {bank ? 'rekening' : 'e-wallet'}
          </Txt>
        </Pressable>
      </ScrollView>

      <Footer>
        {bank ? (
          <Btn label="Konversi kripto ke rekening ini" onPress={() => nav.push('KonversiKripto', { dest: acc.id })} />
        ) : (
          <>
            <Btn label="Top up e-wallet" onPress={() => nav.push('TopUp', { dest: acc.id })} />
            <Btn label="Konversi kripto ke sini" variant="soft" onPress={() => nav.push('KonversiKripto', { dest: acc.id })} />
          </>
        )}
      </Footer>

      <Sheet visible={confirm} onClose={() => setConfirm(false)}>
        <View style={{ alignItems: 'center' }}>
          <Bubble icon="alert" size={56} tone="red" />
          <Txt s={20} w="bold" style={{ marginTop: 14 }}>
            Putuskan {acc.id}?
          </Txt>
          <Txt c="muted" align="center" style={{ marginTop: 8, marginBottom: 18 }}>
            Akun ini tidak lagi bisa dipakai bayar QRIS. Kamu bisa menghubungkannya lagi kapan saja.
          </Txt>
          <View style={{ alignSelf: 'stretch', gap: 10 }}>
            <Btn
              label="Putuskan"
              variant="danger"
              onPress={() => {
                setConfirm(false);
                s.disconnect(acc.id);
                nav.pop();
                toast(`${acc.id} diputuskan`);
              }}
            />
            <Btn label="Batal" variant="soft" onPress={() => setConfirm(false)} />
          </View>
        </View>
      </Sheet>
    </Screen>
  );
}
