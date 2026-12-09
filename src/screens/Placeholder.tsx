import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { Button } from '../ui';

/** Layar sementara untuk tujuan alur yang desainnya belum dibangun. */
export function Placeholder({ title, note, onBack }: { title: string; note: string; onBack: () => void }) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>{note}</Text>
      <Button variant="soft" label="Kembali ke awal" onPress={onBack} style={{ alignSelf: 'stretch', marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontFamily: fonts.bold, fontSize: 28, color: colors.text, textAlign: 'center' },
  note: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.textMuted, textAlign: 'center', marginTop: 12 },
});
