import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { ACCOUNTS, AccountId } from '../data';
import { useCountdown } from '../hooks';
import { Banner, Body, Btn, Bubble, CheckBox, Field, Footer, Header, Logo, LinkBtn, List, Row, Screen, SectionLabel, Sheet, Txt, useToast, IconDisc } from '../kit';
import { mmss } from '../format';
import { useNav, useRoute } from '../nav';
import { Keypad, OtpBoxes, PinStatus, useKeyboardDigits, useShake } from '../pinpad';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { LogoGlobe } from '../ui';

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** "0812-3456-7890" / "812..." -> "+62 812-3456-7890" */
export function formatPhone(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  if (!d.startsWith('62')) d = '62' + d;
  const rest = d.slice(2);
  return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}${rest.length > 7 ? '-' + rest.slice(7, 11) : ''}`.replace(/-$/, '');
}

const Form = ({ children }: { children: React.ReactNode }) => (
  <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    {children}
  </KeyboardAvoidingView>
);

const Title = ({ children, sub }: { children: string; sub?: string }) => (
  <View style={{ marginTop: 4, marginBottom: 20 }}>
    <Txt s={30} w="bold" style={{ letterSpacing: -0.4 }}>
      {children}
    </Txt>
    {sub ? (
      <Txt c="muted" style={{ marginTop: 10 }}>
        {sub}
      </Txt>
    ) : null}
  </View>
);

/* ───────── B1: Buat dompet baru ───────── */
export function BuatDompet() {
  const nav = useNav();
  const store = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);

  const phoneOk = phone.replace(/\D/g, '').length >= 9 && phone.replace(/\D/g, '').length <= 14;
  const ok = name.trim().length >= 3 && phoneOk && isEmail(email) && agree;

  return (
    <Screen>
      <Header />
      <Form>
        <Body>
          <Title sub="Isi data singkat dulu. Nomor HP dipakai untuk kode verifikasi dan masuk ke akun.">Buat dompet baru</Title>
          <Field label="Nama lengkap" value={name} onChangeText={setName} placeholder="Nama sesuai KTP" autoCapitalize="words" textContentType="name" error={touched && name.trim().length < 3 ? 'Isi nama lengkap' : undefined} />
          <Field label="Nomor HP" value={phone} onChangeText={setPhone} placeholder="0812 3456 7890" keyboardType="phone-pad" textContentType="telephoneNumber" error={touched && !phoneOk ? 'Nomor HP tidak valid' : undefined} />
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" error={touched && !isEmail(email) ? 'Format email tidak valid' : undefined} />
          <CheckBox checked={agree} onChange={setAgree}>
            <Txt s={13} c="muted">
              Saya setuju dengan <Txt s={13} w="semibold" c="primary">Syarat & Ketentuan</Txt> dan <Txt s={13} w="semibold" c="primary">Kebijakan Privasi</Txt> UNIVA.
            </Txt>
          </CheckBox>
        </Body>
        <Footer>
          <Btn
            label="Lanjut"
            onPress={() => {
              setTouched(true);
              if (!ok) return;
              store.signUp({ name: name.trim(), phone: formatPhone(phone), email: email.trim() });
              nav.push('VerifikasiHP');
            }}
            style={{ opacity: ok || !touched ? 1 : 0.7 }}
          />
          <LinkBtn label="Sudah punya akun? Masuk" onPress={nav.pop} />
        </Footer>
      </Form>
    </Screen>
  );
}

/* ───────── OTP bersama (B2 / E2) ───────── */
function Otp({ title, subtitle, onVerified, onBack }: { title: string; subtitle: string; onVerified: () => void; onBack?: () => void }) {
  const toast = useToast();
  const t = useTheme();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<PinStatus>('idle');
  const [left, restart] = useCountdown(45);
  const [shake] = useShake();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onDigit = (d: string) => {
    if (status !== 'idle' || code.length >= 6) return;
    const next = code + d;
    setCode(next);
    if (next.length === 6) {
      setStatus('ok');
      // prototipe: tidak ada backend, jadi kode 6 digit apa pun diterima
      timer.current = setTimeout(onVerified, 350);
    }
  };
  const onDelete = () => status === 'idle' && setCode((c) => c.slice(0, -1));
  useKeyboardDigits(onDigit, onDelete);

  return (
    <Screen>
      <Header onBack={onBack} />
      <View style={{ paddingHorizontal: 24 }}>
        <Title sub={subtitle}>{title}</Title>
        <OtpBoxes value={code} status={status === 'ok' ? 'idle' : status} shake={shake} />
        <View style={{ flexDirection: 'row', marginTop: 18, flexWrap: 'wrap' }}>
          <Txt s={15} c="muted">
            Belum terima kode?{' '}
          </Txt>
          {left > 0 ? (
            <Txt s={15} w="semibold" c="primary">
              Kirim ulang dalam {mmss(left)}
            </Txt>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                restart();
                toast('Kode baru dikirim');
              }}
            >
              <Txt s={15} w="semibold" c="primary" style={{ textDecorationLine: 'underline' }}>
                Kirim ulang
              </Txt>
            </Pressable>
          )}
        </View>
        <Txt s={12} c="muted" style={{ marginTop: 10, color: t.muted }}>
          Prototipe: kode 6 digit apa pun diterima.
        </Txt>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ paddingBottom: 24 }}>
        <Keypad onDigit={onDigit} onDelete={onDelete} />
      </View>
    </Screen>
  );
}

/* ───────── B2: Verifikasi nomor HP ───────── */
export function VerifikasiHP() {
  const nav = useNav();
  const { user } = useStore();
  return (
    <Otp
      title="Verifikasi nomor HP"
      subtitle={`Kode 6 digit sudah dikirim lewat SMS ke ${user?.phone ?? ''}`}
      onVerified={() => nav.push('PinBuat', { then: 'siap' })}
    />
  );
}

/* ───────── B3: Dompet siap ───────── */
export function DompetSiap() {
  const nav = useNav();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
        <LogoGlobe size={170} />
        <Txt s={28} w="bold" align="center" style={{ marginTop: 28 }}>
          Dompet kamu siap!
        </Txt>
        <Txt c="muted" align="center" style={{ marginTop: 12 }}>
          Saldo awal masih Rp 0. Hubungkan rekening bank atau e-wallet biar bisa langsung bayar QRIS.
        </Txt>
      </View>
      <Footer>
        <Btn label="Hubungkan akun" onPress={() => nav.push('Hubungkan', { fromSignup: true })} />
        <LinkBtn label="Nanti saja" onPress={() => nav.reset('Home')} />
      </Footer>
    </Screen>
  );
}

/* ───────── E1: Masuk dengan email ───────── */
export function MasukEmail() {
  const nav = useNav();
  const store = useStore();
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const ok = isEmail(email);
  return (
    <Screen>
      <Header />
      <Form>
        <Body>
          <Title sub="Kami kirim kode 6 digit ke email kamu untuk masuk.">Masuk dengan email</Title>
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" hint="Pakai email yang aktif. Kode berlaku 5 menit." error={touched && !ok ? 'Format email tidak valid' : undefined} />
        </Body>
        <Footer>
          <Btn
            label="Kirim kode"
            onPress={() => {
              setTouched(true);
              if (ok) nav.push('KodeEmail', { email: email.trim() });
            }}
          />
          <LinkBtn
            label="Masuk dengan Google"
            onPress={() => {
              store.signInDemo('rani.puspita@gmail.com', 'google');
              nav.push('Login');
            }}
          />
        </Footer>
      </Form>
    </Screen>
  );
}

/* ───────── E2: Masukkan kode ───────── */
export function KodeEmail() {
  const nav = useNav();
  const store = useStore();
  const { params } = useRoute<{ email: string }>();
  return (
    <Otp
      title="Masukkan kode"
      subtitle={`Kode 6 digit sudah dikirim ke ${params?.email ?? ''}`}
      onVerified={() => {
        store.signInDemo(params?.email ?? 'rani.puspita@gmail.com', 'email');
        nav.push('Login');
      }}
    />
  );
}

/* ───────── H1: Hubungkan akun ───────── */
export function Hubungkan() {
  const nav = useNav();
  const store = useStore();
  const toast = useToast();
  const t = useTheme();
  const { params } = useRoute<{ fromSignup?: boolean }>();
  const [q, setQ] = useState('');
  const [target, setTarget] = useState<AccountId | null>(null);

  const match = (id: string) => id.toLowerCase().includes(q.trim().toLowerCase());
  const banks = ACCOUNTS.filter((a) => a.kind === 'bank' && match(a.label));
  const wallets = ACCOUNTS.filter((a) => a.kind === 'ewallet' && match(a.label));
  const targetConnected = target ? store.connected.includes(target) : false;

  const row = (a: (typeof ACCOUNTS)[number]) => {
    const on = store.connected.includes(a.id);
    return (
      <Row
        key={a.id}
        title={a.label}
        sub={on ? 'Terhubung' : undefined}
        left={a.logo ? <Logo source={a.logo} /> : <IconDisc icon="bank" bg={t.chip} color={t.text} />}
        chevron
        onPress={() => setTarget(a.id)}
        style={{}}
      />
    );
  };

  return (
    <Screen>
      <Header title="Hubungkan akun" />
      <Body>
        <Field label="" value={q} onChangeText={setQ} placeholder="Cari bank atau e-wallet" style={{ marginBottom: 4 }} />
        {banks.length > 0 && (
          <>
            <SectionLabel>Rekening bank</SectionLabel>
            <List>{banks.map(row)}</List>
          </>
        )}
        {wallets.length > 0 && (
          <>
            <SectionLabel>E-wallet</SectionLabel>
            <List>{wallets.map(row)}</List>
          </>
        )}
        {banks.length + wallets.length === 0 && (
          <Txt c="muted" align="center" style={{ marginTop: 40 }}>
            Tidak ada hasil untuk &ldquo;{q}&rdquo;.
          </Txt>
        )}
        <View style={{ marginTop: 20 }}>
          <Banner>Akun dihubungkan lewat mitra berlisensi. UNIVA tidak menyimpan PIN atau kata sandi bank kamu.</Banner>
        </View>
      </Body>
      {params?.fromSignup ? (
        <Footer>
          <Btn label={store.connected.length ? 'Selesai' : 'Lewati dulu'} onPress={() => nav.reset('Home')} />
        </Footer>
      ) : null}

      <Sheet visible={!!target} onClose={() => setTarget(null)}>
        <View style={{ alignItems: 'center', paddingBottom: 8 }}>
          <Bubble icon={targetConnected ? 'alert' : 'shieldCheck'} size={56} tone={targetConnected ? 'red' : 'primary'} />
          <Txt s={20} w="bold" style={{ marginTop: 14 }}>
            {targetConnected ? `Putuskan ${target}?` : `Hubungkan ${target}?`}
          </Txt>
          <Txt c="muted" align="center" style={{ marginTop: 8, marginBottom: 18 }}>
            {targetConnected ? 'Saldo akun ini tidak akan tampil dan tidak bisa dipakai bayar sampai dihubungkan lagi.' : 'UNIVA membaca saldo lewat mitra berlisensi. Kamu bisa memutuskannya kapan saja.'}
          </Txt>
          <View style={{ alignSelf: 'stretch', gap: 10 }}>
            <Btn
              label={targetConnected ? 'Putuskan' : 'Hubungkan'}
              variant={targetConnected ? 'danger' : 'primary'}
              onPress={() => {
                if (!target) return;
                if (targetConnected) store.disconnect(target);
                else store.connect(target);
                toast(targetConnected ? `${target} diputuskan` : `${target} terhubung`);
                setTarget(null);
              }}
            />
            <Btn label="Batal" variant="soft" onPress={() => setTarget(null)} />
          </View>
        </View>
      </Sheet>
    </Screen>
  );
}
