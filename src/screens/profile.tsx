import React, { useState } from 'react';
import { Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { group, monthYear } from '../format';
import { Icon, IconName } from '../icons';
import { Avatar, Badge, Banner, Body, Btn, Bubble, Card, Field, Footer, Header, List, Row, Screen, SectionLabel, Sheet, Toggle, Txt, useToast } from '../kit';
import { useNav } from '../nav';
import { useStore, User } from '../store';
import { ThemeName, fonts, palettes, useTheme } from '../theme';
import { GoogleG, LogoGlobe } from '../ui';

/* ───────── S10: Profil ───────── */
export function Profil() {
  const nav = useNav();
  const t = useTheme();
  const s = useStore();
  const [logout, setLogout] = useState(false);
  const u = s.user;
  const pending = s.verification === 'pending';
  const verified = s.verification === 'verified';

  const link = (title: string, icon: IconName, to: string) => (
    <Row title={title} left={<Bubble icon={icon} size={40} />} chevron onPress={() => nav.push(to)} />
  );

  return (
    <Screen bottomInset={false}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <Txt s={32} w="bold" style={{ marginTop: 16, marginBottom: 16, letterSpacing: -0.4 }}>
          Profil
        </Txt>
        <Card style={{ padding: 16 }}>
          <Pressable onPress={() => nav.push('InfoAkun')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Avatar name={u?.name ?? 'U'} size={56} />
            <View style={{ flex: 1 }}>
              <Txt s={19} w="bold" lines={1}>
                {u?.name}
              </Txt>
              <Txt s={14} c="muted" lines={1}>
                {u?.email}
              </Txt>
            </View>
            <Icon name="chevronRight" size={18} color={t.muted} />
          </Pressable>
          <View style={{ backgroundColor: t.tint, borderRadius: 18, padding: 14, marginTop: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name={verified ? 'shieldCheck' : pending ? 'clock' : 'shield'} size={20} color={t.tintText} />
              <View style={{ flex: 1 }}>
                <Txt s={15} w="semibold" style={{ color: t.tintText }}>
                  {verified ? 'Akun terverifikasi' : pending ? 'Verifikasi sedang diproses' : 'Akun belum terverifikasi'}
                </Txt>
                <Txt s={13} style={{ color: t.tintText, opacity: 0.8 }}>
                  {verified ? `Batas saldo e-wallet Rp ${group(s.ewalletLimit)}` : pending ? 'Kami kabari lewat notifikasi begitu selesai.' : 'Naikkan batas saldo e-wallet jadi Rp 10.000.000'}
                </Txt>
              </View>
              {!pending && !verified ? <Btn label="Verifikasi" small onPress={() => nav.push('VerifikasiIntro')} /> : null}
            </View>
            {!pending && !verified ? (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                {[
                  ['idcard', 'Foto KTP'],
                  ['user', 'Selfie + KTP'],
                  ['clock', '± 3 menit'],
                ].map(([ic, label]) => (
                  <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: t.card, borderRadius: 14, paddingHorizontal: 10, height: 28 }}>
                    <Icon name={ic as IconName} size={13} color={t.tintText} />
                    <Txt s={12} w="medium" style={{ color: t.tintText }}>
                      {label}
                    </Txt>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        </Card>

        <View style={{ gap: 14, marginTop: 14 }}>
          <List>
            {link('Data pribadi', 'user', 'DataPribadi')}
            {link('Keamanan akun', 'lock', 'Keamanan')}
          </List>
          <List>
            {link('Pengaturan aplikasi', 'settings', 'Pengaturan')}
            {link('Program referral', 'gift', 'Referral')}
            {link('Tentang UNIVA', 'info', 'Tentang')}
          </List>
          <List>
            {link('Pusat bantuan', 'help', 'Bantuan')}
            <Row title="Keluar" titleColor="red" left={<Bubble icon="logout" size={40} tone="red" />} onPress={() => setLogout(true)} />
          </List>
        </View>
      </ScrollView>

      <Sheet visible={logout} onClose={() => setLogout(false)}>
        <View style={{ alignItems: 'center' }}>
          <Bubble icon="logout" size={56} tone="red" />
          <Txt s={20} w="bold" style={{ marginTop: 14 }}>
            Keluar dari UNIVA?
          </Txt>
          <Txt c="muted" align="center" style={{ marginTop: 8, marginBottom: 18 }}>
            Kamu perlu masuk lagi untuk melihat saldo dan transaksi.
          </Txt>
          <View style={{ alignSelf: 'stretch', gap: 10 }}>
            <Btn
              label="Keluar"
              variant="danger"
              onPress={() => {
                setLogout(false);
                s.logout();
                nav.reset('Masuk');
              }}
            />
            <Btn label="Batal" variant="soft" onPress={() => setLogout(false)} />
          </View>
        </View>
      </Sheet>
    </Screen>
  );
}

/* ───────── S10a: Info akun ───────── */
export function InfoAkun() {
  const t = useTheme();
  const toast = useToast();
  const { user, verification } = useStore();
  if (!user) return <Screen>{null}</Screen>;
  const copy = async () => {
    await Clipboard.setStringAsync(user.accountId);
    toast('ID akun disalin');
  };
  const rows: [string, React.ReactNode][] = [
    ['Nomor HP', <Txt key="p" s={15} w="medium">{user.phone}</Txt>],
    ['Status akun', <Badge key="s" label={verification === 'verified' ? 'Terverifikasi' : verification === 'pending' ? 'Sedang diverifikasi' : 'Belum terverifikasi'} tone={verification === 'verified' ? 'green' : undefined} />],
    ['Bergabung', <Txt key="j" s={15} w="medium">{monthYear(new Date(user.joined))}</Txt>],
  ];
  return (
    <Screen>
      <Header title="Info akun" />
      <Body>
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <Avatar name={user.name} size={88} />
          <Txt s={24} w="bold" style={{ marginTop: 14 }}>
            {user.name}
          </Txt>
          <Txt c="muted">{user.email}</Txt>
          {user.provider === 'google' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.chip, borderRadius: 14, paddingHorizontal: 12, height: 28, marginTop: 10 }}>
              <GoogleG size={14} />
              <Txt s={12} w="medium">
                Terhubung dengan Google
              </Txt>
            </View>
          ) : null}
        </View>
        <Card style={{ marginTop: 22, paddingVertical: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 }}>
            <Txt s={15} c="muted">
              ID akun
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Txt s={15} w="semibold">
                {user.accountId}
              </Txt>
              <Pressable onPress={copy} accessibilityRole="button" accessibilityLabel="Salin ID akun" style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.tint, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="copy" size={15} color={t.primary} />
              </Pressable>
            </View>
          </View>
          {rows.map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }}>
              <Txt s={15} c="muted">
                {k}
              </Txt>
              {v}
            </View>
          ))}
        </Card>
        <Txt s={13} c="muted" style={{ marginTop: 14 }}>
          Bagikan ID akun ke CS saat minta bantuan. ID ini tidak bisa dipakai untuk masuk atau menarik dana.
        </Txt>
        <Txt s={13} c="muted" style={{ marginTop: 8, opacity: 0.8 }}>
          Untuk mengubah data, buka Profil &gt; Data pribadi.
        </Txt>
      </Body>
    </Screen>
  );
}

/* ───────── P1: Data pribadi ───────── */
export function DataPribadi() {
  const t = useTheme();
  const toast = useToast();
  const { user, patchUser } = useStore();
  const [edit, setEdit] = useState<{ key: 'name' | 'phone' | 'birth' | 'address'; label: string } | null>(null);
  const [val, setVal] = useState('');
  if (!user) return <Screen>{null}</Screen>;

  const open = (key: 'name' | 'phone' | 'birth' | 'address', label: string) => {
    setVal(((user as User)[key] as string) ?? '');
    setEdit({ key, label });
  };
  const item = (label: string, key: 'name' | 'phone' | 'birth' | 'address', empty = 'Belum diisi') => (
    <Row key={key} title={label} sub={(user[key] as string) || empty} chevron onPress={() => open(key, label)} />
  );

  return (
    <Screen>
      <Header title="Data pribadi" />
      <Body>
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <Pressable onPress={() => toast('Ganti foto belum tersedia di prototipe')} accessibilityRole="button" accessibilityLabel="Ganti foto">
            <Avatar name={user.name} size={84} />
            <View style={{ position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: 14, backgroundColor: t.card, borderWidth: 2, borderColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="camera" size={14} color={t.primary} />
            </View>
          </Pressable>
          {user.provider === 'google' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.chip, borderRadius: 14, paddingHorizontal: 12, height: 28, marginTop: 12 }}>
              <Txt s={12} w="medium">
                Terhubung dengan Google
              </Txt>
            </View>
          ) : null}
        </View>
        <View style={{ marginTop: 20 }}>
          <List>
            {item('Nama lengkap', 'name')}
            <Row title="Email" sub={user.email} />
            {item('Nomor HP', 'phone')}
            {item('Tanggal lahir', 'birth')}
            {item('Alamat', 'address')}
          </List>
        </View>
        <Txt s={13} c="muted" style={{ marginTop: 14 }}>
          Nama, tanggal lahir, dan alamat akan disesuaikan dengan KTP setelah verifikasi.
        </Txt>
      </Body>

      <Sheet visible={!!edit} onClose={() => setEdit(null)}>
        <Txt s={18} w="bold" style={{ marginBottom: 14 }}>
          Ubah {edit?.label.toLowerCase()}
        </Txt>
        <Field label={edit?.label ?? ''} value={val} onChangeText={setVal} autoFocus placeholder={edit?.key === 'birth' ? 'mis. Salatiga, 14 Mei 2004' : undefined} style={{ marginBottom: 16 }} />
        <Btn
          label="Simpan"
          disabled={val.trim().length < 2}
          onPress={() => {
            if (!edit) return;
            patchUser({ [edit.key]: val.trim() });
            setEdit(null);
            toast('Perubahan disimpan');
          }}
        />
      </Sheet>
    </Screen>
  );
}

/* ───────── P2: Keamanan akun ───────── */
export function Keamanan() {
  const nav = useNav();
  const toast = useToast();
  const { prefs, setPref, user } = useStore();
  const [confirm, setConfirm] = useState(false);
  const soon = () => toast('Belum tersedia di prototipe');
  return (
    <Screen>
      <Header title="Keamanan akun" />
      <Body>
        <SectionLabel>Akses</SectionLabel>
        <List>
          <Row title="Ubah PIN" left={<Bubble icon="lock" size={40} />} chevron onPress={() => nav.push('PinBuat', { then: 'ubah' })} />
          <Row title="Masuk dengan biometrik" sub="Face ID atau sidik jari" left={<Bubble icon="smile" size={40} />} right={<Toggle label="Biometrik" value={prefs.biometric} onChange={(v) => setPref('biometric', v)} />} />
          <Row
            title="PIN untuk setiap transaksi"
            left={<Bubble icon="shieldCheck" size={40} />}
            right={<Toggle label="PIN untuk setiap transaksi" value={prefs.pinPerTx} onChange={(v) => (v ? setPref('pinPerTx', true) : setConfirm(true))} />}
          />
        </List>
        <SectionLabel>Perangkat dan akun</SectionLabel>
        <List>
          <Row title="Perangkat terhubung" left={<Bubble icon="device" size={40} />} right={<Txt c="muted" s={14}>2</Txt>} chevron onPress={soon} />
          <Row title="Akun Google" sub={user?.provider === 'google' ? user.email : 'Belum terhubung'} left={<Bubble icon="globe" size={40} />} right={<Txt c="muted" s={13}>{user?.provider === 'google' ? 'Terhubung' : ''}</Txt>} chevron onPress={soon} />
          <Row title="Riwayat masuk" left={<Bubble icon="clock" size={40} />} chevron onPress={soon} />
        </List>
        <View style={{ marginTop: 20 }}>
          <Banner icon="shield">UNIVA tidak pernah meminta PIN atau kode OTP kamu lewat telepon, chat, atau email.</Banner>
        </View>
      </Body>

      <Sheet visible={confirm} onClose={() => setConfirm(false)}>
        <View style={{ alignItems: 'center' }}>
          <Bubble icon="alert" size={56} tone="red" />
          <Txt s={20} w="bold" style={{ marginTop: 14 }}>
            Matikan PIN transaksi?
          </Txt>
          <Txt c="muted" align="center" style={{ marginTop: 8, marginBottom: 18 }}>
            Siapa pun yang memegang HP kamu bisa membayar tanpa PIN. Kami sarankan tetap aktif.
          </Txt>
          <View style={{ alignSelf: 'stretch', gap: 10 }}>
            <Btn label="Tetap aktifkan" onPress={() => setConfirm(false)} />
            <Btn
              label="Matikan"
              variant="soft"
              onPress={() => {
                setPref('pinPerTx', false);
                setConfirm(false);
              }}
            />
          </View>
        </View>
      </Sheet>
    </Screen>
  );
}

/* ───────── P3: Pengaturan aplikasi ───────── */
const THEMES: { id: ThemeName; label: string }[] = [
  { id: 'terang', label: 'Terang' },
  { id: 'gelap', label: 'Gelap' },
  { id: 'teal', label: 'Teal' },
];

function ThemeTile({ id, label, on, onPress }: { id: ThemeName; label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const p = palettes[id];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', gap: 6, padding: 8, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? t.primary : t.border, backgroundColor: t.card }}>
      <View style={{ width: '100%', height: 84, borderRadius: 12, backgroundColor: p.bg, padding: 8, gap: 6, borderWidth: 1, borderColor: p.border }}>
        <View style={{ height: 22, borderRadius: 7, backgroundColor: p.primary }} />
        <View style={{ height: 7, borderRadius: 3, backgroundColor: p.chip, width: '80%' }} />
        <View style={{ height: 7, borderRadius: 3, backgroundColor: p.chip, width: '55%' }} />
      </View>
      <Txt s={14} w={on ? 'semibold' : 'medium'} c={on ? 'primary' : 'text'}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Pengaturan() {
  const toast = useToast();
  const { prefs, setPref } = useStore();
  return (
    <Screen>
      <Header title="Pengaturan aplikasi" />
      <Body>
        <SectionLabel>Tampilan</SectionLabel>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {THEMES.map((th) => (
            <ThemeTile key={th.id} id={th.id} label={th.label} on={prefs.theme === th.id} onPress={() => setPref('theme', th.id)} />
          ))}
        </View>
        <SectionLabel>Umum</SectionLabel>
        <List>
          <Row title="Sembunyikan saldo" sub="Saldo tampil sebagai ••••" left={<Bubble icon="eyeOff" size={40} />} right={<Toggle label="Sembunyikan saldo" value={prefs.hideBalance} onChange={(v) => setPref('hideBalance', v)} />} />
          <Row title="Bahasa" left={<Bubble icon="globe" size={40} />} right={<Txt c="muted" s={14}>Indonesia</Txt>} chevron onPress={() => toast('Hanya Bahasa Indonesia untuk saat ini')} />
        </List>
        <SectionLabel>Notifikasi</SectionLabel>
        <List>
          <Row title="Transaksi" sub="Pembayaran, top up, konversi" left={<Bubble icon="bell" size={40} />} right={<Toggle label="Notifikasi transaksi" value={prefs.notifTx} onChange={(v) => setPref('notifTx', v)} />} />
          <Row title="Pergerakan harga kripto" left={<Bubble icon="trendUp" size={40} />} right={<Toggle label="Notifikasi harga kripto" value={prefs.notifPrice} onChange={(v) => setPref('notifPrice', v)} />} />
          <Row title="Promo dan info" left={<Bubble icon="megaphone" size={40} />} right={<Toggle label="Promo dan info" value={prefs.notifPromo} onChange={(v) => setPref('notifPromo', v)} />} />
        </List>
      </Body>
    </Screen>
  );
}

/* ───────── P4: Ajak teman ───────── */
export function Referral() {
  const t = useTheme();
  const toast = useToast();
  const { user } = useStore();
  const first = (user?.name ?? 'UNIVA').split(' ')[0].replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8);
  const code = `${first}2026`;
  const steps = ['Bagikan kode ke teman', 'Teman daftar dan verifikasi akun', 'Bonus masuk setelah transaksi pertama'];
  return (
    <Screen>
      <Header title="Ajak teman" />
      <Body>
        <View style={{ backgroundColor: t.primary, borderRadius: 24, padding: 20, marginTop: 4 }}>
          <Icon name="gift" size={30} color="#fff" />
          <Txt s={24} w="bold" c="white" style={{ marginTop: 10 }}>
            Ajak teman pakai UNIVA
          </Txt>
          <Txt s={14} c="white" style={{ marginTop: 6, opacity: 0.9 }}>
            Kamu dan temanmu sama-sama dapat bonus saldo setelah transaksi pertamanya.
          </Txt>
        </View>
        <SectionLabel>Kode referral kamu</SectionLabel>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 2, borderStyle: 'dashed', borderColor: t.primary + '66', borderRadius: 18, paddingLeft: 18, paddingRight: 10, height: 64, backgroundColor: t.card }}>
          <Txt s={22} w="bold" style={{ letterSpacing: 2 }}>
            {code}
          </Txt>
          <Pressable
            onPress={async () => {
              await Clipboard.setStringAsync(code);
              toast('Kode disalin');
            }}
            accessibilityRole="button"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: t.tint, borderRadius: 16, paddingHorizontal: 14, height: 36 }}
          >
            <Icon name="copy" size={14} color={t.primary} />
            <Txt s={14} w="semibold" c="primary">
              Salin
            </Txt>
          </Pressable>
        </View>
        <SectionLabel>Cara kerjanya</SectionLabel>
        <List>
          {steps.map((s, i) => (
            <Row key={s} title={s} left={<View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.tint, alignItems: 'center', justifyContent: 'center' }}><Txt s={13} w="bold" c="primary">{String(i + 1)}</Txt></View>} />
          ))}
        </List>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
          <Txt s={14} c="muted">
            Teman yang sudah bergabung
          </Txt>
          <Txt s={14} w="semibold">
            0 orang
          </Txt>
        </View>
      </Body>
      <Footer>
        <Btn
          label="Bagikan kode"
          onPress={() => {
            Share.share({ message: `Yuk pakai UNIVA Wallet! Daftar pakai kode referral ${code}.` }).catch(() => toast('Tidak bisa membuka menu bagikan'));
          }}
        />
      </Footer>
    </Screen>
  );
}

/* ───────── P5: Tentang UNIVA ───────── */
export function Tentang() {
  const toast = useToast();
  const soon = () => toast('Segera hadir');
  return (
    <Screen>
      <Header title="Tentang UNIVA" />
      <Body>
        <View style={{ alignItems: 'center', marginTop: 4 }}>
          <LogoGlobe size={120} />
          <Txt s={22} w="bold" style={{ marginTop: 8 }}>
            UNIVA Wallet
          </Txt>
          <Txt s={14} c="muted">
            Versi 0.1 (prototipe)
          </Txt>
          <Txt s={15} c="muted" align="center" style={{ marginTop: 14 }}>
            Dompet digital untuk bayar QRIS dari saldo, rekening bank, atau aset kripto. Konversi kripto ke rupiah diproses oleh mitra berlisensi.
          </Txt>
        </View>
        <View style={{ marginTop: 22 }}>
          <List>
            <Row title="Syarat dan Ketentuan" left={<Bubble icon="doc" size={40} />} chevron onPress={soon} />
            <Row title="Kebijakan Privasi" left={<Bubble icon="shield" size={40} />} chevron onPress={soon} />
            <Row title="Mitra dan perizinan" left={<Bubble icon="check" size={40} />} chevron onPress={soon} />
            <Row title="Beri penilaian" left={<Bubble icon="star" size={40} />} chevron onPress={soon} />
          </List>
        </View>
        <Txt s={12} c="muted" align="center" style={{ marginTop: 28 }}>
          © 2026 UNIVA. Proyek prototipe untuk tugas kuliah.
        </Txt>
      </Body>
    </Screen>
  );
}

/* ───────── P6: Pusat bantuan ───────── */
const FAQ: { cat: string; q: string; a: string }[] = [
  { cat: 'Konversi kripto', q: 'Kenapa kurs bisa berubah saat bayar?', a: 'Harga kripto bergerak setiap saat. Kurs dikunci selama 30 detik di layar konversi; kalau lewat, kamu bisa memperbarui kurs sebelum lanjut.' },
  { cat: 'Konversi kripto', q: 'Berapa lama konversi kripto diproses?', a: 'Biasanya beberapa detik. Pembayaran dianggap selesai setelah mitra berlisensi mengonfirmasi konversi ke rupiah.' },
  { cat: 'Akun dan KYC', q: 'Cara verifikasi akun (KYC)', a: 'Buka Profil, ketuk Verifikasi, lalu foto KTP, selfie dengan KTP, dan periksa data diri. Prosesnya sekitar 3 menit.' },
  { cat: 'Pembayaran QRIS', q: 'Kenapa pembayaran saya gagal?', a: 'Penyebab paling umum: saldo sumber dana tidak cukup atau kurs kedaluwarsa. Pilih sumber dana lain atau top up, lalu coba lagi.' },
  { cat: 'Keamanan', q: 'Bagaimana kalau saya lupa PIN?', a: 'Buka Profil > Keamanan akun > Ubah PIN. UNIVA tidak pernah meminta PIN atau OTP lewat telepon, chat, atau email.' },
];
const CATS: { label: string; icon: IconName }[] = [
  { label: 'Pembayaran QRIS', icon: 'scan' },
  { label: 'Konversi kripto', icon: 'swap' },
  { label: 'Akun dan KYC', icon: 'user' },
  { label: 'Keamanan', icon: 'shield' },
];

export function Bantuan() {
  const t = useTheme();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const list = FAQ.filter((f) => (!cat || f.cat === cat) && f.q.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Screen>
      <Header title="Pusat bantuan" />
      <Body>
        <Txt s={26} w="bold" style={{ marginTop: 4, marginBottom: 14 }}>
          Ada yang bisa dibantu?
        </Txt>
        <View style={{ height: 48, borderRadius: 24, backgroundColor: t.card, borderWidth: 1, borderColor: t.border, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 }}>
          <Icon name="search" size={18} color={t.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Cari pertanyaan" placeholderTextColor={t.muted} accessibilityLabel="Cari pertanyaan" style={{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: t.text, padding: 0, outlineStyle: 'none' } as object} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
          {CATS.map((c) => {
            const on = cat === c.label;
            return (
              <Pressable key={c.label} onPress={() => setCat(on ? null : c.label)} accessibilityRole="button" accessibilityState={{ selected: on }} style={{ width: '47.8%', backgroundColor: t.card, borderRadius: 18, padding: 14, gap: 10, borderWidth: on ? 2 : 0, borderColor: t.primary }}>
                <Bubble icon={c.icon} size={36} />
                <Txt s={15} w="semibold">
                  {c.label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
        <SectionLabel>{cat ?? 'Pertanyaan populer'}</SectionLabel>
        {list.length === 0 ? (
          <Txt c="muted" align="center" style={{ marginTop: 16 }}>
            Tidak ada pertanyaan yang cocok.
          </Txt>
        ) : (
          <List>
            {list.map((f) => {
              const on = open === f.q;
              return (
                <View key={f.q}>
                  <Row title={f.q} right={<Icon name={on ? 'chevronUp' : 'chevronDown'} size={18} color={t.muted} />} onPress={() => setOpen(on ? null : f.q)} />
                  {on ? (
                    <Txt s={14} c="muted" style={{ paddingBottom: 14 }}>
                      {f.a}
                    </Txt>
                  ) : null}
                </View>
              );
            })}
          </List>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.tint, borderRadius: 20, padding: 16, marginTop: 20, gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Txt s={15} w="semibold" style={{ color: t.tintText }}>
              Masih butuh bantuan?
            </Txt>
            <Txt s={13} style={{ color: t.tintText, opacity: 0.8 }}>
              Tim kami siap bantu lewat chat
            </Txt>
          </View>
          <Btn label="Chat CS" small onPress={() => toast('Chat CS belum tersedia di prototipe')} />
        </View>
      </Body>
    </Screen>
  );
}
