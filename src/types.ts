export type TabId = 'home' | 'bahan' | 'resep' | 'kalkulator' | 'daftar-jual';

export type ModeHitung = 'persen' | 'kunci-hpp' | 'rupiah';

export type RoundingMode = 'none' | '500' | '1000' | '900';

export type SatuanTipe =
  | 'kg'
  | 'ons'
  | 'liter'
  | 'gram'
  | 'ml'
  | 'meter'
  | 'yard'
  | 'cm'
  | 'roll'
  | 'pcs'
  | 'potong'
  | 'lusin'
  | 'kodi'
  | 'rim'
  | 'lembar'
  | 'jam'
  | 'layanan';

export type SatuanHasilJadi = 'ml' | 'gram' | 'pcs' | 'cm';

export interface KomposisiItem {
  bahanId: string;
  takaran: number;
}

export interface BahanItem {
  id: string;
  nama: string;
  isBahanJadi?: boolean;
  // Bahan mentah fields
  tipeSatuan?: SatuanTipe;
  jumlahBeli?: number;
  hargaBeli?: number;
  faktorKonversi?: number;
  // Bahan jadi fields
  komposisi?: KomposisiItem[];
  hasilJadi?: number;
  // Shared
  satuanKecil: string;
  hargaSatuanKecil: number;
}

export interface ResepItem {
  id: string;
  nama: string;
  porsi: number;
  komposisi: KomposisiItem[];
}

export interface BiayaLainDetail {
  kemasan: number;
  label: number;
  energi: number;
  lainnya: number;
}

export interface DaftarJualItem {
  id: string;
  resepId: string;
  namaProduk: string;
  biayaLain: number;
  biayaLainDetail?: BiayaLainDetail;
  hppTersimpan: number;
  hargaJual: number;
  modeHitung: ModeHitung;
  targetPersen?: number;
  roundingMode?: RoundingMode;
  komisiOjolPersen?: number;
  tanggalSimpan: string;
}

export interface KalkulatorDraft {
  biayaLain: number;
  biayaLainDetail?: BiayaLainDetail;
  modeHitung: ModeHitung;
  persenUntung: number;
  targetHppPersen: number;
  hargaManual: number;
  roundingMode: RoundingMode;
  komisiOjolPersen: number;
}

export interface AppBackupPayload {
  app: 'CatatModal UMKM';
  version: number;
  exportedAt: string;
  daftarBahan: BahanItem[];
  daftarResep: ResepItem[];
  daftarHargaJual: DaftarJualItem[];
}

export interface ToastState {
  id: number;
  pesan: string;
  tipe: 'sukses' | 'hapus' | 'info';
  undoLabel?: string;
  onUndo?: () => void;
}
