import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { AppBackupPayload, BahanItem, DaftarJualItem, ResepItem } from '../types';
import { downloadTextFile, getHppTerkiniByResepId } from '../utils/units';
import { ModalShell } from './ModalShell';
import { PWAInstallButton } from './PWAInstallButton';

interface HelpBackupModalProps {
  open: boolean;
  initialTab?: 'panduan' | 'data';
  onClose: () => void;
  daftarBahan: BahanItem[];
  daftarResep: ResepItem[];
  daftarHargaJual: DaftarJualItem[];
  onRestoreBackup: (payload: {
    daftarBahan: BahanItem[];
    daftarResep: ResepItem[];
    daftarHargaJual: DaftarJualItem[];
  }) => void;
  onRequestClearAll: () => void;
  onRequestLoadDemo: () => void;
  onNotify: (pesan: string, tipe?: 'sukses' | 'hapus' | 'info') => void;
}

export function HelpBackupModal({
  open,
  initialTab = 'panduan',
  onClose,
  daftarBahan,
  daftarResep,
  daftarHargaJual,
  onRestoreBackup,
  onRequestClearAll,
  onRequestLoadDemo,
  onNotify,
}: HelpBackupModalProps) {
  const [activeTab, setActiveTab] = useState<'panduan' | 'data'>(initialTab);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const handleExportJson = () => {
    const payload: AppBackupPayload = {
      app: 'CatatModal UMKM',
      version: 1,
      exportedAt: new Date().toISOString(),
      daftarBahan,
      daftarResep,
      daftarHargaJual,
    };
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `backup-catatmodal-${dateSlug}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    onNotify('Backup data berhasil diunduh ke perangkat Anda.');
  };

  const handleExportCsv = () => {
    const headers = [
      'Nama Produk',
      'HPP Tersimpan (Rp)',
      'HPP Sekarang (Rp)',
      'Biaya Kemasan/Gas (Rp)',
      'Harga Jual (Rp)',
      'Laba Kotor (Rp)',
      'Porsi HPP (%)',
      'Tanggal Simpan',
    ];
    const rows = daftarHargaJual.map((item) => {
      const hppNow =
        getHppTerkiniByResepId(item.resepId, daftarResep, daftarBahan, item.biayaLain) ??
        item.hppTersimpan;
      const laba = item.hargaJual - hppNow;
      const rasioHpp = item.hargaJual > 0 ? (hppNow / item.hargaJual) * 100 : 0;
      const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
      return [
        escapeCsv(item.namaProduk),
        Math.round(item.hppTersimpan),
        Math.round(hppNow),
        Math.round(item.biayaLain || 0),
        Math.round(item.hargaJual),
        Math.round(laba),
        Math.round(rasioHpp * 10) / 10,
        escapeCsv(item.tanggalSimpan),
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadTextFile(`daftar-harga-jual-${dateSlug}.csv`, csv, 'text/csv;charset=utf-8;');
    onNotify('Tabel harga jual CSV siap dibuka di Excel.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (
          !parsed ||
          !Array.isArray(parsed.daftarBahan) ||
          !Array.isArray(parsed.daftarResep)
        ) {
          onNotify('File backup tidak dikenali. Pastikan memilih file JSON dari CatatModal.', 'hapus');
          return;
        }
        onRestoreBackup({
          daftarBahan: parsed.daftarBahan,
          daftarResep: parsed.daftarResep,
          daftarHargaJual: Array.isArray(parsed.daftarHargaJual) ? parsed.daftarHargaJual : [],
        });
        onNotify('Data backup berhasil dipulihkan!');
        onClose();
      } catch {
        onNotify('File tidak dapat dibaca. Coba file backup lain.', 'hapus');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Panduan & Backup Data"
      subtitle="Pelajari alur hitung HPP atau simpan cadangan data Anda."
      maxWidthClass="max-w-lg"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Mengerti, Tutup
        </button>
      }
    >
      <div className="space-y-4">
        {/* Segmented Control */}
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('panduan')}
            className={`flex-1 min-h-[40px] py-2 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'panduan'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cara Pakai
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('data')}
            className={`flex-1 min-h-[40px] py-2 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'data'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Backup & Reset Data
          </button>
        </div>

        {activeTab === 'panduan' ? (
          <div className="space-y-4 divide-y divide-slate-100">
            <div className="pt-1">
              <p className="text-sm font-bold text-slate-900">1. Catat harga belanja di tab Bahan</p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Masukkan harga beli apa adanya. Misalnya beli tepung 1 kg seharga Rp 20.000, aplikasi otomatis menghitung Rp 20 per gram. Jika sering meracik saus atau adonan dasar, buat sebagai Resep Bahan Jadi.
              </p>
            </div>
            <div className="pt-4">
              <p className="text-sm font-bold text-slate-900">2. Susun takaran di tab Resep</p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Pilih bahan mentah maupun bahan jadi beserta takarannya. Jika satu adonan jadi 10 kue, cukup isi hasil resep 10 porsi agar HPP per potong langsung keluar.
              </p>
            </div>
            <div className="pt-4">
              <p className="text-sm font-bold text-slate-900">3. Atur margin dan harga cantik di tab Hitung</p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Tambahkan biaya kemasan atau gas per porsi. Pilih target untung (%) atau kunci persen HPP, bulatkan ke angka enak (misal kelipatan Rp 1.000), lalu simpan ke Daftar Harga Jual.
              </p>
            </div>
            <div className="pt-4">
              <p className="text-sm font-bold text-slate-900">4. Pantau kenaikan harga di tab Harga Jual</p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Saat harga belanja naik, cukup klik <span className="font-semibold text-slate-800">Ubah Harga</span> di tab Bahan. Produk yang terdampak otomatis diberi tanda peringatan di tab Harga Jual agar keuntungan Anda tetap aman.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Semua data tersimpan otomatis di perangkat ini tanpa perlu daftar akun. Unduh file cadangan secara berkala agar data aman jika ganti HP atau membersihkan browser.
            </p>

            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="tabular-nums">{daftarBahan.length} bahan</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{daftarResep.length} resep</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{daftarHargaJual.length} harga jual</span>
            </div>

            <div className="space-y-2.5">
              <PWAInstallButton variant="menu" />

              <button
                type="button"
                onClick={handleExportJson}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <Download className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="leading-tight">Unduh Cadangan Lengkap (JSON)</div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    Simpan semua bahan, resep, dan harga jual
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <Upload className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="leading-tight">Pulihkan dari Cadangan (JSON)</div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    Muat ulang data dari file backup sebelumnya
                  </div>
                </div>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                disabled={daftarHargaJual.length === 0}
                onClick={handleExportCsv}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 text-sm font-semibold flex items-center gap-3 transition-colors cursor-pointer text-left"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="leading-tight">Unduh Tabel Harga Jual (CSV / Excel)</div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    Siap dibuka di Excel atau Google Sheets
                  </div>
                </div>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestLoadDemo();
                }}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Muat Contoh Demo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestClearAll();
                }}
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan Semua</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
