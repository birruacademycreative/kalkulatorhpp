import { useMemo, useState } from 'react';
import { Check, Edit3, FlaskConical, Plus, Search, Trash2, X } from 'lucide-react';
import type { BahanItem, ResepItem } from '../types';
import {
  countBahanUsage,
  formatAngka,
  formatInputRibuan,
  formatRupiah,
  getHargaSatuanTerkecil,
  getInfoKonversi,
  parseAngkaRibuan,
} from '../utils/units';

interface BahanViewProps {
  daftarBahan: BahanItem[];
  daftarResep: ResepItem[];
  hasDemoData: boolean;
  onAddMentah: () => void;
  onAddJadi: () => void;
  onEditBahan: (bahan: BahanItem) => void;
  onQuickUpdatePrice: (bahanId: string, newHargaBeli: number) => void;
  onDeleteBahan: (bahan: BahanItem) => void;
  onRequestClearDemo: () => void;
  onDismissDemoBanner: () => void;
}

type FilterBahan = 'semua' | 'mentah' | 'jadi';

export function BahanView({
  daftarBahan,
  daftarResep,
  hasDemoData,
  onAddMentah,
  onAddJadi,
  onEditBahan,
  onQuickUpdatePrice,
  onDeleteBahan,
  onRequestClearDemo,
  onDismissDemoBanner,
}: BahanViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterBahan>('semua');
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickPriceVal, setQuickPriceVal] = useState('');

  const counts = useMemo(() => {
    const jadi = daftarBahan.filter((b) => b.isBahanJadi).length;
    return {
      semua: daftarBahan.length,
      mentah: daftarBahan.length - jadi,
      jadi,
    };
  }, [daftarBahan]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return daftarBahan.filter((b) => {
      if (filter === 'mentah' && b.isBahanJadi) return false;
      if (filter === 'jadi' && !b.isBahanJadi) return false;
      if (!q) return true;
      return b.nama.toLowerCase().includes(q);
    });
  }, [daftarBahan, filter, search]);

  const openQuickPrice = (bahan: BahanItem) => {
    setQuickEditId(bahan.id);
    setQuickPriceVal(
      bahan.hargaBeli ? Math.round(bahan.hargaBeli).toLocaleString('id-ID') : ''
    );
  };

  const commitQuickPrice = (bahanId: string) => {
    const numeric = parseAngkaRibuan(quickPriceVal);
    if (numeric > 0) {
      onQuickUpdatePrice(bahanId, numeric);
    }
    setQuickEditId(null);
  };

  return (
    <div className="animate-view-in space-y-5">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Data Bahan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ubah harga belanja di sini agar semua resep otomatis ikut menyesuaikan.
          </p>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={onAddMentah}
            className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Bahan Mentah</span>
          </button>
          <button
            type="button"
            onClick={onAddJadi}
            className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FlaskConical className="w-4 h-4 shrink-0 text-emerald-700" />
            <span>Bahan Jadi</span>
          </button>
        </div>
      </div>

      {/* Subtle demo bar */}
      {hasDemoData && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
            Saat ini menampilkan data contoh agar alur hitung mudah dicoba. Siap mulai dengan data usaha sendiri?
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRequestClearDemo}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Kosongkan Demo
            </button>
            <button
              type="button"
              onClick={onDismissDemoBanner}
              aria-label="Sembunyikan pemberitahuan demo"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama bahan..."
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
          {([
            { id: 'semua', label: `Semua (${counts.semua})` },
            { id: 'mentah', label: `Mentah (${counts.mentah})` },
            { id: 'jadi', label: `Jadi (${counts.jadi})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 sm:flex-none min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ingredient List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            {daftarBahan.length === 0
              ? 'Belum ada data bahan'
              : 'Tidak ada bahan yang cocok dengan pencarian'}
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            {daftarBahan.length === 0
              ? 'Mulai dengan mencatat bahan belanja pertama Anda agar modal resep bisa dihitung otomatis.'
              : 'Coba kata kunci lain atau pilih filter Semua.'}
          </p>
          {daftarBahan.length === 0 && (
            <button
              type="button"
              onClick={onAddMentah}
              className="mt-1 inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Bahan Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((bahan) => {
            const hargaUnit = getHargaSatuanTerkecil(bahan, daftarBahan);
            const usageCount = countBahanUsage(bahan.id, daftarResep, daftarBahan);
            const isQuickEditing = quickEditId === bahan.id;

            if (bahan.isBahanJadi) {
              const totalOlahan = hargaUnit * (bahan.hasilJadi || 0);
              const komposisiText = (bahan.komposisi || [])
                .map((k) => {
                  const p = daftarBahan.find((x) => x.id === k.bahanId);
                  return p ? `${p.nama} ${formatAngka(k.takaran)} ${p.satuanKecil}` : '';
                })
                .filter(Boolean)
                .join(' · ');

              return (
                <article
                  key={bahan.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                          <span>Bahan Jadi</span>
                          {usageCount > 0 && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-slate-500 tabular-nums">
                                Dipakai di {usageCount} resep
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5 leading-snug">
                          {bahan.nama}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                          {formatRupiah(hargaUnit)}
                        </div>
                        <div className="text-xs text-slate-500">per {bahan.satuanKecil}</div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
                      Hasil {formatAngka(bahan.hasilJadi || 0)} {bahan.satuanKecil} · Total modal{' '}
                      {formatRupiah(totalOlahan)}
                    </p>
                    {komposisiText && (
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {komposisiText}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEditBahan(bahan)}
                      className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah Takaran</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBahan(bahan)}
                      aria-label={`Hapus ${bahan.nama}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            }

            const info = getInfoKonversi(bahan.tipeSatuan);
            return (
              <article
                key={bahan.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <span>Bahan Mentah</span>
                        {usageCount > 0 && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="tabular-nums">Dipakai di {usageCount} resep</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5 leading-snug">
                        {bahan.nama}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                        {formatRupiah(hargaUnit)}
                      </div>
                      <div className="text-xs text-slate-500">per {bahan.satuanKecil}</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 tabular-nums">
                    Beli {formatAngka(bahan.jumlahBeli || 0)} {info.labelBeli} seharga{' '}
                    <span className="font-semibold text-slate-800">
                      {formatRupiah(bahan.hargaBeli || 0)}
                    </span>
                  </p>
                </div>

                {isQuickEditing ? (
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoFocus
                        value={quickPriceVal}
                        onChange={(e) => setQuickPriceVal(formatInputRibuan(e.target.value))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitQuickPrice(bahan.id);
                          if (e.key === 'Escape') setQuickEditId(null);
                        }}
                        aria-label={`Harga baru untuk ${bahan.nama}`}
                        className="w-full min-h-[40px] bg-white border border-emerald-600 rounded-xl pl-8 pr-3 py-1.5 text-sm font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => commitQuickPrice(bahan.id)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickEditId(null)}
                      aria-label="Batal ubah harga"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openQuickPrice(bahan)}
                      className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Ubah Harga Cepat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditBahan(bahan)}
                      aria-label={`Edit lengkap ${bahan.nama}`}
                      className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBahan(bahan)}
                      aria-label={`Hapus ${bahan.nama}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
