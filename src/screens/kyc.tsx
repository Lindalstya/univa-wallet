import React, { useState } from 'react';
import { View } from 'react-native';
import { Icon, IconName } from '../icons';
import { Banner, Body, Btn, Bubble, Card, Field, Footer, Header, LinkBtn, List, Row, Screen, Txt } from '../kit';
import { useNav } from '../nav';
import { useStore } from '../store';
import { useTheme } from '../theme';

/* K1: Verifikasi identitas */
export function VerifikasiIntro() {
  const nav = useNav();
  const steps: [IconName, string, string][] = [
    ['idcard', 'Foto KTP', 'Pastikan semua tulisan terbaca jelas'],
    ['smile', 'Selfie dengan KTP', 'Pegang KTP di dekat wajahmu'],
    ['doc', 'Cek data diri', 'Samakan dengan data di KTP'],
  ];
  return (
    <Screen>
      <Header title="Verifikasi identitas" />
      <Body>
        <Txt s={28} w="bold" style={{ marginTop: 4, letterSpacing: -0.4 }}>
          Verifikasi akunmu
        </Txt>
        <Txt c="muted" style={{ marginTop: 8, marginBottom: 20 }}>
          Dibutuhkan untuk konversi kripto dan saldo besar. Prosesnya sekitar 3 menit.
        </Txt>
        <List>
          {steps.map(([ic, title, sub], i) => (
            <Row key={title} title={`${i + 1}. ${title}`} sub={sub} left={<Bubble icon={ic} size={40} />} />
          ))}
        </List>
        <View style={{ marginTop: 16 }}>
          <Banner icon="shield">Datamu dienkripsi dan hanya dipakai untuk verifikasi.</Banner>
        </View>
      </Body>
      <Footer>
        <Btn label="Mulai verifikasi" onPress={() => nav.push('FotoKtp')} />
        <LinkBtn label="Nanti saja" onPress={nav.pop} />
      </Footer>
    </Screen>
  );
}

/** Kamera tiruan untuk K2/K3 (prototipe, tidak memakai kamera asli). */
function Capture({ title, hint, frame, shot, onShot, next, onNext }: { title: string; hint: string; frame: 'ktp' | 'selfie'; shot: boolean; onShot: (v: boolean) => void; next: string; onNext: () => void }) {
  const t = useTheme();
  return (
    <Screen bg="#150A1F">
      <Header title={title} onDark />
      <Txt c="white" s={15} align="center" style={{ marginTop: 12, paddingHorizontal: 40, opacity: 0.85 }}>
        {hint}
      </Txt>
      <View style={{ alignItems: 'center', marginTop: 32 }}>
        <View
          style={{
            width: frame === 'ktp' ? 320 : 240,
            height: frame === 'ktp' ? 200 : 300,
            maxWidth: '88%',
            borderRadius: frame === 'ktp' ? 18 : 120,
            borderWidth: 3,
            borderStyle: 'dashed',
            borderColor: shot ? '#2DD4BF' : '#fff',
            backgroundColor: shot ? 'rgba(45,212,191,0.15)' : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={shot ? 'check' : frame === 'ktp' ? 'idcard' : 'smile'} size={48} color={shot ? '#2DD4BF' : '#fff'} />
          <Txt c="white" s={13} style={{ marginTop: 8, opacity: 0.8 }}>
            {shot ? 'Foto tersimpan' : 'Prototipe: kamera tiruan'}
          </Txt>
        </View>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}>
        {shot ? (
          <>
            <Btn label={next} onPress={onNext} />
            <Btn label="Ulangi foto" variant="soft" onPress={() => onShot(false)} />
          </>
        ) : (
          <Btn label="Ambil foto" onPress={() => onShot(true)} style={{ backgroundColor: t.primary }} />
        )}
      </View>
    </Screen>
  );
}

export function FotoKtp() {
  const nav = useNav();
  const [shot, setShot] = useState(false);
  return <Capture title="Foto KTP" hint="Letakkan KTP di dalam bingkai. Hindari pantulan cahaya." frame="ktp" shot={shot} onShot={setShot} next="Lanjut" onNext={() => nav.push('SelfieKtp')} />;
}

export function SelfieKtp() {
  const nav = useNav();
  const [shot, setShot] = useState(false);
  return <Capture title="Selfie dengan KTP" hint="Pegang KTP di dekat wajah. Wajah dan KTP harus terlihat jelas." frame="selfie" shot={shot} onShot={setShot} next="Lanjut" onNext={() => nav.push('CekData')} />;
}

/* K4: Cek data diri */
export function CekData() {
  const nav = useNav();
  const { user, startVerification } = useStore();
  const [name, setName] = useState(user?.name ?? '');
  const [nik, setNik] = useState('');
  const [birth, setBirth] = useState(user?.birth ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const valid = name.trim().length > 2 && nik.length === 16 && birth.trim().length > 3 && address.trim().length > 3;
  return (
    <Screen>
      <Header title="Cek data diri" />
      <Body>
        <Card style={{ gap: 14 }}>
          <Field label="Nama sesuai KTP" value={name} onChangeText={setName} />
          <Field label="NIK (16 digit)" value={nik} onChangeText={(s) => setNik(s.replace(/\D/g, '').slice(0, 16))} keyboardType="number-pad" placeholder="3373xxxxxxxxxxxx" />
          <Field label="Tempat, tanggal lahir" value={birth} onChangeText={setBirth} placeholder="Salatiga, 14 Mei 2004" />
          <Field label="Alamat" value={address} onChangeText={setAddress} />
        </Card>
        <Txt s={13} c="muted" style={{ marginTop: 12 }}>
          Pastikan sama persis dengan KTP supaya verifikasi tidak ditolak.
        </Txt>
      </Body>
      <Footer>
        <Btn
          label="Kirim verifikasi"
          disabled={!valid}
          onPress={() => {
            startVerification({ name: name.trim(), birth: birth.trim(), address: address.trim() });
            nav.reset('Home');
            nav.push('Verifying');
          }}
        />
      </Footer>
    </Screen>
  );
}

/* K5: Sedang diverifikasi */
export function Verifying() {
  const nav = useNav();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
        <Bubble icon="clock" size={88} />
        <Txt s={26} w="bold" align="center" style={{ marginTop: 24 }}>
          Sedang diverifikasi
        </Txt>
        <Txt c="muted" align="center" style={{ marginTop: 10 }}>
          Biasanya selesai dalam beberapa menit. Kami kabari lewat notifikasi begitu selesai.
        </Txt>
      </View>
      <Footer>
        <Btn label="Kembali ke beranda" onPress={() => nav.reset('Home')} />
      </Footer>
    </Screen>
  );
}
