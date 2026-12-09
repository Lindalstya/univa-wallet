/** Pemformat angka gaya Indonesia (titik ribuan, koma desimal) tanpa bergantung pada Intl. */

export function group(n: number): string {
  const s = Math.abs(Math.round(n)).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** 30000 -> "Rp 30.000" */
export function rp(n: number): string {
  return (n < 0 ? '-Rp ' : 'Rp ') + group(n);
}

/** 30000 -> "30.000" */
export const num = (n: number) => (n < 0 ? '-' : '') + group(n);

/** Angka desimal: 0.000325 -> "0,000325" */
export function dec(n: number, digits: number): string {
  const [i, f = ''] = Math.abs(n).toFixed(digits).split('.');
  return group(Number(i)) + (digits > 0 ? ',' + f : '');
}

/** 96800000 -> "Rp 96,8 jt" */
export function jt(n: number): string {
  return 'Rp ' + (n / 1_000_000).toFixed(1).replace('.', ',') + ' jt';
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PENUH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const p2 = (n: number) => String(n).padStart(2, '0');

/** "18/11/2026 09:41" */
export const dateTimeSlash = (d: Date) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
/** "3 Des 2026, 12:47" */
export const dateTimeShort = (d: Date) => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}, ${p2(d.getHours())}:${p2(d.getMinutes())}`;
/** "12:47" */
export const hm = (d: Date) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
/** "November 2026" */
export const monthYear = (d: Date) => `${BULAN_PENUH[d.getMonth()]} ${d.getFullYear()}`;
/** "20261203" */
export const ymd = (d: Date) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
/** Detik -> "0:28" */
export const mmss = (s: number) => `${Math.floor(s / 60)}:${p2(s % 60)}`;
