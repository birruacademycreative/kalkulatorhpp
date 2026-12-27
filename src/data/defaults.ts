import type { BahanItem, DaftarJualItem, ResepItem } from '../types';

export const DEFAULT_BAHAN: BahanItem[] = [
  {
    id: 'b1',
    nama: 'Tepung Terigu',
    tipeSatuan: 'kg',
    jumlahBeli: 1,
    hargaBeli: 20000,
    satuanKecil: 'gram',
    faktorKonversi: 1000,
    hargaSatuanKecil: 20,
  },
  {
    id: 'b2',
    nama: 'Ayam Segar',
    tipeSatuan: 'potong',
    jumlahBeli: 7,
    hargaBeli: 70000,
    satuanKecil: 'potong',
    faktorKonversi: 1,
    hargaSatuanKecil: 10000,
  },
  {
    id: 'b3',
    nama: 'Minyak Goreng',
    tipeSatuan: 'liter',
    jumlahBeli: 1,
    hargaBeli: 18000,
    satuanKecil: 'ml',
    faktorKonversi: 1000,
    hargaSatuanKecil: 18,
  },
  {
    id: 'b4',
    nama: 'Bumbu Marinasi & Kremes',
    tipeSatuan: 'pcs',
    jumlahBeli: 1,
    hargaBeli: 5000,
    satuanKecil: 'pcs',
    faktorKonversi: 1,
    hargaSatuanKecil: 5000,
  },
  {
    id: 'bj1',
    nama: 'Adonan Kremes Siap Pakai',
    isBahanJadi: true,
    komposisi: [
      { bahanId: 'b1', takaran: 500 },
      { bahanId: 'b4', takaran: 1 },
    ],
    hasilJadi: 600,
    satuanKecil: 'gram',
    hargaSatuanKecil: 25,
  },
];

export const DEFAULT_RESEP: ResepItem[] = [
  {
    id: 'r1',
    nama: 'Ayam Goreng Kremes (1 Porsi)',
    porsi: 1,
    komposisi: [
      { bahanId: 'b2', takaran: 1 },
      { bahanId: 'b3', takaran: 100 },
      { bahanId: 'bj1', takaran: 80 },
    ],
  },
];

export const DEFAULT_DAFTAR_JUAL: DaftarJualItem[] = [
  {
    id: 'dj_demo_1',
    resepId: 'r1',
    namaProduk: 'Ayam Goreng Kremes (1 Porsi)',
    biayaLain: 1500,
    biayaLainDetail: {
      kemasan: 1000,
      label: 200,
      energi: 300,
      lainnya: 0,
    },
    hppTersimpan: 15300,
    hargaJual: 23000,
    modeHitung: 'persen',
    targetPersen: 50,
    roundingMode: '1000',
    komisiOjolPersen: 20,
    tanggalSimpan: 'Contoh Awal',
  },
];
