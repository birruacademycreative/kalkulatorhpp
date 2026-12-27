import type { BahanItem, DaftarJualItem, ResepItem, RoundingMode, SatuanTipe } from '../types';

export interface InfoKonversi {
  satuanKecil: string;
  faktor: number;
  labelBeli: string;
}

export interface SatuanOptionGroup {
  label: string;
  options: { value: SatuanTipe; label: string; contoh: string }[];
}

export const SATUAN_GROUPS: SatuanOptionGroup[] = [
  {
    label: 'Kuliner & Sembako (Berat & Cairan)',
    options: [
      { value: 'kg', label: 'Kilogram (kg) ke Gram', contoh: 'Contoh: 1 kg tepung = 1.000 gram' },
      { value: 'ons', label: 'Ons (100 gr) ke Gram', contoh: 'Contoh: 5 ons gula = 500 gram' },
      { value: 'liter', label: 'Liter (L) ke Mililiter (ml)', contoh: 'Contoh: 1 liter minyak = 1.000 ml' },
      { value: 'gram', label: 'Langsung Gram (gr)', contoh: 'Contoh: 250 gram keju' },
      { value: 'ml', label: 'Langsung Mililiter (ml)', contoh: 'Contoh: 500 ml susu cair' },
    ],
  },
  {
    label: 'Penjahit, Konveksi & Kerajinan (Panjang)',
    options: [
      { value: 'meter', label: 'Meter (m) ke Centimeter (cm)', contoh: 'Contoh: 2 meter kain = 200 cm' },
      { value: 'yard', label: 'Yard (91,44 cm) ke cm', contoh: 'Contoh: 1 yard kain = 91,44 cm' },
      { value: 'cm', label: 'Langsung Centimeter (cm)', contoh: 'Contoh: 100 cm pita' },
      { value: 'roll', label: 'Roll / Gulungan', contoh: 'Contoh: 1 roll benang atau stiker' },
    ],
  },
  {
    label: 'Jumlah, Grosir & Percetakan',
    options: [
      { value: 'pcs', label: 'Pcs / Biji / Bungkus / Butir', contoh: 'Contoh: 10 butir telur' },
      { value: 'potong', label: 'Potong (Ayam / Daging / Kain)', contoh: 'Contoh: 7 potong ayam' },
      { value: 'lusin', label: 'Lusin (12 pcs) ke Pcs', contoh: 'Contoh: 2 lusin kancing = 24 pcs' },
      { value: 'kodi', label: 'Kodi (20 pcs) ke Pcs', contoh: 'Contoh: 1 kodi kain = 20 pcs' },
      { value: 'rim', label: 'Rim (500 lembar) ke Lembar', contoh: 'Contoh: 1 rim kertas = 500 lembar' },
      { value: 'lembar', label: 'Lembar / Helai', contoh: 'Contoh: 50 lembar plastik' },
    ],
  },
  {
    label: 'Jasa, Salon, Laundry & Tenaga Kerja',
    options: [
      { value: 'jam', label: 'Jam Kerja / Sewa Alat ke Menit', contoh: 'Contoh: 1 jam = 60 menit' },
      { value: 'layanan', label: 'Paket Jasa / Sesi / Sekali Pakai', contoh: 'Contoh: 1 sesi ongkos jahit' },
    ],
  },
];

export function getInfoKonversi(tipeSatuan?: string): InfoKonversi {
  switch (tipeSatuan) {
    case 'kg':
      return { satuanKecil: 'gram', faktor: 1000, labelBeli: 'kg' };
    case 'ons':
      return { satuanKecil: 'gram', faktor: 100, labelBeli: 'ons' };
    case 'liter':
      return { satuanKecil: 'ml', faktor: 1000, labelBeli: 'liter' };
    case 'gram':
      return { satuanKecil: 'gram', faktor: 1, labelBeli: 'gram' };
    case 'ml':
      return { satuanKecil: 'ml', faktor: 1, labelBeli: 'ml' };
    case 'meter':
      return { satuanKecil: 'cm', faktor: 100, labelBeli: 'meter' };
    case 'yard':
      return { satuanKecil: 'cm', faktor: 91.44, labelBeli: 'yard' };
    case 'cm':
      return { satuanKecil: 'cm', faktor: 1, labelBeli: 'cm' };
    case 'roll':
      return { satuanKecil: 'roll', faktor: 1, labelBeli: 'roll' };
    case 'pcs':
      return { satuanKecil: 'pcs', faktor: 1, labelBeli: 'pcs' };
    case 'potong':
      return { satuanKecil: 'potong', faktor: 1, labelBeli: 'potong' };
    case 'lusin':
      return { satuanKecil: 'pcs', faktor: 12, labelBeli: 'lusin' };
    case 'kodi':
      return { satuanKecil: 'pcs', faktor: 20, labelBeli: 'kodi' };
    case 'rim':
      return { satuanKecil: 'lembar', faktor: 500, labelBeli: 'rim' };
    case 'lembar':
      return { satuanKecil: 'lembar', faktor: 1, labelBeli: 'lembar' };
    case 'jam':
      return { satuanKecil: 'menit', faktor: 60, labelBeli: 'jam' };
    case 'layanan':
      return { satuanKecil: 'layanan', faktor: 1, labelBeli: 'layanan' };
    default:
      return { satuanKecil: 'pcs', faktor: 1, labelBeli: 'pcs' };
  }
}

export function formatRupiah(angka: number): string {
  if (!Number.isFinite(angka)) return 'Rp 0';
  const pembulatan = Math.round(angka * 100) / 100;
  return (
    'Rp ' +
    pembulatan.toLocaleString('id-ID', {
      minimumFractionDigits: pembulatan % 1 !== 0 ? 1 : 0,
      maximumFractionDigits: 2,
    })
  );
}

export function formatRupiahBulat(angka: number): string {
  if (!Number.isFinite(angka)) return 'Rp 0';
  return 'Rp ' + Math.round(angka).toLocaleString('id-ID');
}

export function formatAngka(angka: number, maxFraction = 2): string {
  if (!Number.isFinite(angka)) return '0';
  return angka.toLocaleString('id-ID', { maximumFractionDigits: maxFraction });
}

export function formatInputRibuan(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return parseInt(digits, 10).toLocaleString('id-ID');
}

export function parseAngkaRibuan(nilaiStr: string | number | undefined): number {
  if (typeof nilaiStr === 'number') return Number.isFinite(nilaiStr) ? nilaiStr : 0;
  if (!nilaiStr) return 0;
  const cleaned = String(nilaiStr).replace(/\./g, '').replace(/[^0-9]/g, '');
  return parseFloat(cleaned) || 0;
}

export function getHargaSatuanTerkecil(bahan: BahanItem | undefined, allBahan: BahanItem[]): number {
  if (!bahan) return 0;
  if (bahan.isBahanJadi) {
    const totalPenyusun = (bahan.komposisi || []).reduce((acc, item) => {
      const mentah = allBahan.find((b) => b.id === item.bahanId);
      if (mentah && !mentah.isBahanJadi) {
        return acc + getHargaSatuanTerkecil(mentah, allBahan) * item.takaran;
      }
      return acc;
    }, 0);
    return bahan.hasilJadi && bahan.hasilJadi > 0 ? totalPenyusun / bahan.hasilJadi : 0;
  }
  return bahan.hargaSatuanKecil || 0;
}

export function hitungTotalModalResep(resep: ResepItem, allBahan: BahanItem[]): number {
  return resep.komposisi.reduce((acc, item) => {
    const bahan = allBahan.find((b) => b.id === item.bahanId);
    if (!bahan) return acc;
    return acc + getHargaSatuanTerkecil(bahan, allBahan) * item.takaran;
  }, 0);
}

export function hitungHppPerPorsi(resep: ResepItem, allBahan: BahanItem[], biayaLain = 0): number {
  const totalModal = hitungTotalModalResep(resep, allBahan);
  const hppBahan = resep.porsi > 0 ? totalModal / resep.porsi : 0;
  return hppBahan + (biayaLain || 0);
}

export function getHppTerkiniByResepId(
  resepId: string,
  allResep: ResepItem[],
  allBahan: BahanItem[],
  biayaLain = 0
): number | null {
  const resep = allResep.find((r) => r.id === resepId);
  if (!resep) return null;
  return hitungHppPerPorsi(resep, allBahan, biayaLain);
}

export function countAffectedSellingPrices(
  daftarHargaJual: DaftarJualItem[],
  allResep: ResepItem[],
  allBahan: BahanItem[]
): number {
  return daftarHargaJual.reduce((count, item) => {
    const hppSekarang = getHppTerkiniByResepId(item.resepId, allResep, allBahan, item.biayaLain);
    if (hppSekarang !== null && Math.abs(Math.round(hppSekarang) - Math.round(item.hppTersimpan)) >= 1) {
      return count + 1;
    }
    return count;
  }, 0);
}

export function applyRounding(harga: number, mode: RoundingMode): number {
  if (!Number.isFinite(harga) || harga <= 0) return 0;
  switch (mode) {
    case '500':
      return Math.ceil(harga / 500) * 500;
    case '1000':
      return Math.ceil(harga / 1000) * 1000;
    case '900': {
      // Harga psikologis berakhiran .900 di atas/sama dengan harga hitung
      const base = Math.floor(harga / 1000) * 1000 + 900;
      return base >= harga ? base : base + 1000;
    }
    default:
      return Math.round(harga);
  }
}

export function hitungHargaOjol(hargaBersihTarget: number, komisiPersen: number): number {
  if (hargaBersihTarget <= 0 || komisiPersen <= 0 || komisiPersen >= 100) return Math.round(hargaBersihTarget);
  return Math.ceil(hargaBersihTarget / (1 - komisiPersen / 100) / 500) * 500;
}

export function countBahanUsage(bahanId: string, allResep: ResepItem[], allBahan: BahanItem[]): number {
  const diResep = allResep.filter((r) => r.komposisi.some((k) => k.bahanId === bahanId)).length;
  const diBahanJadi = allBahan.filter(
    (b) => b.isBahanJadi && (b.komposisi || []).some((k) => k.bahanId === bahanId)
  ).length;
  return diResep + diBahanJadi;
}

export function formatTanggalSekarang(): string {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
