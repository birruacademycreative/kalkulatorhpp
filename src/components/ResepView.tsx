import { useMemo, useState } from 'react';
import { Calculator, Copy, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import type { BahanItem, ResepItem } from '../types';
import {
  formatAngka,
  formatRupiah,
  getHargaSatuanTerkecil,
  hitungTotalModalResep,
} from '../utils/units';

interface ResepViewProps {
  daftarResep: ResepItem[];
  daftarBahan: BahanItem[];
  onAddResep: () => void;
  onEditResep: (resep: ResepItem) => void;
  onDuplicateResep: (resep: ResepItem) => void;
  onDeleteResep: (resep: ResepItem) => void;
  onHitungHarga: (resepId: string) => void;
}

export function ResepView({
  daftarResep,
  daftarBahan,
  onAddResep,
  onEditResep,
  onDuplicateResep,
  onDeleteResep,
  onHitungHarga,
}: ResepViewProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return daftarResep;
    return daftarResep.filter((r) => r.nama.toLowerCase().includes(q));
  }, [daftarResep, search]);

  return (
    <div className="animate-view-in space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Resep Produk</h1>
          <p className="text-sm text-slate-500 mt-1">
            Susun takaran bahan untuk melihat modal HPP per porsi secara otomatis.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddResep}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Resep Baru</span>
        </button>
      </div>

      {/* Search */}
      {daftarResep.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk..."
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
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            {daftarResep.length === 0
              ? 'Belum ada resep produk'
              : 'Produk tidak ditemukan'}
          </p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            {daftarResep.length === 0
              ? 'Buat resep pertama Anda untuk menghitung modal HPP per porsi secara akurat.'
              : 'Coba gunakan kata kunci pencarian lain.'}
          </p>
          {daftarResep.length === 0 && (
            <button
              type="button"
              onClick={onAddResep}
              className="mt-1 inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Resep Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((resep) => {
            const totalModal = hitungTotalModalResep(resep, daftarBahan);
            const hppPerPorsi = resep.porsi > 0 ? totalModal / resep.porsi : 0;

            return (
              <article
                key={resep.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-4">
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 leading-snug">
                        {resep.nama}
                      </h2>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 tabular-nums">
                        <span>Hasil {formatAngka(resep.porsi)} porsi</span>
                        <span aria-hidden="true">·</span>
                        <span>{resep.komposisi.length} bahan</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs text-slate-500">HPP / porsi</div>
                      <div className="text-xl font-extrabold text-emerald-700 tabular-nums leading-tight mt-0.5">
                        {formatRupiah(hppPerPorsi)}
                      </div>
                    </div>
                  </div>

                  {/* Ingredient breakdown with hairline dividers (no nested card border) */}
                  <div className="border-t border-slate-100 pt-3 space-y-1.5">
                    {resep.komposisi.map((item, idx) => {
                      const bahan = daftarBahan.find((b) => b.id === item.bahanId);
                      if (!bahan) {
                        return (
                          <div
                            key={`${item.bahanId}_${idx}`}
                            className="flex justify-between text-xs text-rose-600 py-0.5"
                          >
                            <span>Bahan telah dihapus</span>
                            <span className="tabular-nums">Rp 0</span>
                          </div>
                        );
                      }
                      const subtotal = getHargaSatuanTerkecil(bahan, daftarBahan) * item.takaran;
                      return (
                        <div
                          key={`${item.bahanId}_${idx}`}
                          className="flex items-baseline justify-between gap-3 text-xs py-0.5"
                        >
                          <span className="text-slate-600 min-w-0 truncate">
                            <span className="text-slate-800 font-medium">{bahan.nama}</span>
                            <span className="text-slate-400">
                              {' '}
                              · {formatAngka(item.takaran)} {bahan.satuanKecil}
                              {bahan.isBahanJadi ? ' (Jadi)' : ''}
                            </span>
                          </span>
                          <span className="font-semibold text-slate-800 tabular-nums shrink-0">
                            {formatRupiah(subtotal)}
                          </span>
                        </div>
                      );
                    })}

                    <div className="flex justify-between items-center text-xs font-bold text-slate-900 pt-2 mt-1 border-t border-dashed border-slate-200 tabular-nums">
                      <span>Total Modal 1 Resep</span>
                      <span>{formatRupiah(totalModal)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onHitungHarga(resep.id)}
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Hitung Harga Jual</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateResep(resep)}
                    title="Salin resep ini"
                    aria-label={`Duplikat ${resep.nama}`}
                    className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditResep(resep)}
                    aria-label={`Edit ${resep.nama}`}
                    className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteResep(resep)}
                    aria-label={`Hapus ${resep.nama}`}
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
