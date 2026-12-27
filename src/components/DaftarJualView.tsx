import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Copy,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { BahanItem, DaftarJualItem, ResepItem } from '../types';
import {
  formatRupiah,
  formatRupiahBulat,
  getHppTerkiniByResepId,
  hitungHargaOjol,
} from '../utils/units';

interface DaftarJualViewProps {
  daftarHargaJual: DaftarJualItem[];
  daftarResep: ResepItem[];
  daftarBahan: BahanItem[];
  onRecalculate: (item: DaftarJualItem) => void;
  onDelete: (item: DaftarJualItem) => void;
  onGoToKalkulator: () => void;
  onNotify: (pesan: string, tipe?: 'sukses' | 'hapus' | 'info') => void;
}

type FilterJual = 'semua' | 'perlu-cek';

export function DaftarJualView({
  daftarHargaJual,
  daftarResep,
  daftarBahan,
  onRecalculate,
  onDelete,
  onGoToKalkulator,
  onNotify,
}: DaftarJualViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterJual>('semua');

  const enriched = useMemo(() => {
    return daftarHargaJual.map((item) => {
      const resepAda = daftarResep.find((r) => r.id === item.resepId);
      const hppSekarang = getHppTerkiniByResepId(
        item.resepId,
        daftarResep,
        daftarBahan,
        item.biayaLain
      );
      const hppValid = hppSekarang !== null ? hppSekarang : item.hppTersimpan;
      const selisihHpp = Math.round(hppValid) - Math.round(item.hppTersimpan);
      const adaPerubahan = Boolean(resepAda) && Math.abs(selisihHpp) >= 1;
      const labaAktual = item.hargaJual - hppValid;
      const markupAktual = hppValid > 0 ? (labaAktual / hppValid) * 100 : 0;
      const porsiHpp = item.hargaJual > 0 ? (hppValid / item.hargaJual) * 100 : 0;

      return {
        item,
        resepAda,
        namaTampil: resepAda ? resepAda.nama : item.namaProduk,
        hppValid,
        selisihHpp,
        adaPerubahan,
        labaAktual,
        markupAktual,
        porsiHpp,
      };
    });
  }, [daftarHargaJual, daftarResep, daftarBahan]);

  const affectedCount = enriched.filter((x) => x.adaPerubahan).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((entry) => {
      if (filter === 'perlu-cek' && !entry.adaPerubahan) return false;
      if (!q) return true;
      return entry.namaTampil.toLowerCase().includes(q);
    });
  }, [enriched, filter, search]);

  const handleCopyAll = async () => {
    if (enriched.length === 0) return;
    const lines = [
      'Daftar Harga Jual Produk',
      '------------------------',
      ...enriched.map(
        (e, i) => `${i + 1}. ${e.namaTampil} — ${formatRupiahBulat(e.item.hargaJual)}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onNotify('Daftar harga berhasil disalin, siap ditempel ke WhatsApp atau catatan.');
    } catch {
      onNotify('Tidak dapat menyalin otomatis. Coba pilih teks secara manual.', 'info');
    }
  };

  const handleCopySingle = async (entry: (typeof enriched)[number]) => {
    const text = [
      entry.namaTampil,
      `Harga Jual: ${formatRupiahBulat(entry.item.hargaJual)}`,
      `Modal HPP: ${formatRupiah(entry.hppValid)} (${Math.round(entry.porsiHpp)}%)`,
      `Laba Kotor: ${formatRupiah(entry.labaAktual)}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`Info harga "${entry.namaTampil}" berhasil disalin.`);
    } catch {
      onNotify('Gagal menyalin teks.', 'info');
    }
  };

  return (
    <div className="animate-view-in space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Daftar Harga Jual</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pantau harga jual resmi dan peringatan otomatis jika modal bahan berubah.
          </p>
        </div>

        {daftarHargaJual.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Copy className="w-4 h-4 text-emerald-700" />
            <span>Salin Daftar Harga</span>
          </button>
        )}
      </div>

      {/* Global HPP Change Alert */}
      {affectedCount > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3.5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950 leading-relaxed flex-1">
            <p className="font-bold">
              Ada {affectedCount} produk yang modal HPP-nya berubah
            </p>
            <p className="text-xs text-amber-900 mt-0.5">
              Harga bahan baku atau takaran resep telah diperbarui sejak harga jual disimpan. Tinjau agar keuntungan tetap sesuai target.
            </p>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      {daftarHargaJual.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full min-h-[44px] bg-white border border-slate-200 rounded-xl pl-10 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Bersihkan pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setFilter('semua')}
              className={`flex-1 sm:flex-none min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                filter === 'semua'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({daftarHargaJual.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('perlu-cek')}
              className={`flex-1 sm:flex-none min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                filter === 'perlu-cek'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Perlu Cek ({affectedCount})
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            {daftarHargaJual.length === 0
              ? 'Belum ada harga jual yang disimpan'
              : filter === 'perlu-cek'
                ? 'Semua produk sudah sesuai modal terbaru'
                : 'Produk tidak ditemukan'}
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            {daftarHargaJual.length === 0
              ? 'Hitung harga produk di tab Hitung, lalu tekan tombol Simpan ke Daftar Harga Jual.'
              : filter === 'perlu-cek'
                ? 'Tidak ada selisih modal HPP pada daftar harga jual Anda saat ini.'
                : 'Coba ubah kata kunci pencarian.'}
          </p>
          {daftarHargaJual.length === 0 && (
            <button
              type="button"
              onClick={onGoToKalkulator}
              className="mt-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              Buka Kalkulator Harga
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((entry) => {
            const {
              item,
              resepAda,
              namaTampil,
              hppValid,
              selisihHpp,
              adaPerubahan,
              labaAktual,
              markupAktual,
              porsiHpp,
            } = entry;
            const naik = selisihHpp > 0;
            const ojolPrice =
              item.komisiOjolPersen && item.komisiOjolPersen > 0
                ? hitungHargaOjol(item.hargaJual, item.komisiOjolPersen)
                : null;

            return (
              <article
                key={item.id}
                className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  adaPerubahan ? 'border-amber-400' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-3.5">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 leading-snug">
                        {namaTampil}
                      </h2>
                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                        <span>Disimpan {item.tanggalSimpan}</span>
                        {ojolPrice && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              Ojol ({item.komisiOjolPersen}%): {formatRupiahBulat(ojolPrice)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs text-slate-500">Harga Jual</div>
                      <div className="text-xl font-extrabold text-emerald-700 tabular-nums leading-tight mt-0.5">
                        {formatRupiahBulat(item.hargaJual)}
                      </div>
                    </div>
                  </div>

                  {/* Alert line if recipe deleted or HPP changed */}
                  {!resepAda ? (
                    <div className="bg-slate-100 text-slate-700 text-xs px-3.5 py-2.5 rounded-xl">
                      Resep asli produk ini sudah dihapus. Anda tetap bisa menghapus kartu harga ini.
                    </div>
                  ) : adaPerubahan ? (
                    <div
                      className={`text-xs px-3.5 py-2.5 rounded-xl flex items-start gap-2 ${
                        naik ? 'bg-amber-50 text-amber-950' : 'bg-sky-50 text-sky-950'
                      }`}
                    >
                      <AlertCircle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          naik ? 'text-amber-700' : 'text-sky-700'
                        }`}
                      />
                      <div className="tabular-nums leading-relaxed">
                        <span className="font-bold">
                          HPP {naik ? 'naik' : 'turun'} {formatRupiah(Math.abs(selisihHpp))}
                        </span>
                        <span className="block opacity-90">
                          Modal lama {formatRupiah(item.hppTersimpan)} menjadi {formatRupiah(hppValid)}
                        </span>
                      </div>
                    </div>
                  ) : null}

                  {/* Summary metrics */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-500 block">Modal HPP Sekarang</span>
                      <span className="font-bold text-slate-900 text-sm tabular-nums mt-0.5 block">
                        {formatRupiah(hppValid)}{' '}
                        <span className="text-xs font-medium text-slate-500">
                          ({Math.round(porsiHpp)}%)
                        </span>
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block">Laba Kotor / Porsi</span>
                      <span
                        className={`font-bold text-sm tabular-nums mt-0.5 block ${
                          labaAktual < 0 ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {formatRupiah(labaAktual)}{' '}
                        <span className="text-xs font-medium">
                          ({Math.round(markupAktual)}%)
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!resepAda}
                    onClick={() => onRecalculate(item)}
                    className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                      adaPerubahan
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{adaPerubahan ? 'Sesuaikan Harga Jual' : 'Hitung Ulang'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySingle(entry)}
                    aria-label={`Salin info harga ${namaTampil}`}
                    title="Salin info harga"
                    className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`Hapus ${namaTampil}`}
                    className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
