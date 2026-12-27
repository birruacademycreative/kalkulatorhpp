import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calculator,
  Package,
  Plus,
  Tags,
  X,
} from 'lucide-react';
import type { BahanItem, DaftarJualItem, ResepItem, TabId } from '../types';
import {
  formatAngka,
  formatRupiah,
  formatRupiahBulat,
  getHargaSatuanTerkecil,
  getHppTerkiniByResepId,
  hitungTotalModalResep,
} from '../utils/units';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  daftarBahan: BahanItem[];
  daftarResep: ResepItem[];
  daftarHargaJual: DaftarJualItem[];
  affectedCount: number;
  hasDemoData: boolean;
  onNavigate: (tab: TabId) => void;
  onAddBahan: () => void;
  onAddResep: () => void;
  onHitungResep: (resepId: string) => void;
  onRequestClearDemo: () => void;
  onDismissDemoBanner: () => void;
}

export function HomeView({
  daftarBahan,
  daftarResep,
  daftarHargaJual,
  affectedCount,
  hasDemoData,
  onNavigate,
  onAddBahan,
  onAddResep,
  onHitungResep,
  onRequestClearDemo,
  onDismissDemoBanner,
}: HomeViewProps) {
  const bahanJadiCount = daftarBahan.filter((b) => b.isBahanJadi).length;
  const bahanMentahCount = daftarBahan.length - bahanJadiCount;

  const avgMargin = (() => {
    const valid = daftarHargaJual
      .map((item) => {
        const hppNow =
          getHppTerkiniByResepId(item.resepId, daftarResep, daftarBahan, item.biayaLain) ??
          item.hppTersimpan;
        if (item.hargaJual <= 0) return null;
        return ((item.hargaJual - hppNow) / item.hargaJual) * 100;
      })
      .filter((v): v is number => v !== null);
    if (valid.length === 0) return null;
    return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
  })();

  const recentBahan = daftarBahan.slice(0, 5);
  const recentResep = daftarResep.slice(0, 4);
  const recentHargaJual = daftarHargaJual.slice(0, 4);

  return (
    <div className="animate-view-in space-y-6">
      {/* Install di HP (otomatis sembunyi jika sudah terpasang) */}
      <PWAInstallButton variant="banner" />

      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Ringkasan Usaha</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pantau stok data bahan, resep produk, dan harga jual Anda dalam satu tempat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onAddBahan}
            className="flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Bahan</span>
          </button>
          <button
            type="button"
            onClick={onAddResep}
            className="flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Resep</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('kalkulator')}
            className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calculator className="w-4 h-4 shrink-0" />
            <span>Hitung Harga</span>
          </button>
        </div>
      </div>

      {/* Subtle Demo Bar */}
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

      {/* HPP Change Alert Banner */}
      {affectedCount > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950 leading-relaxed">
              <p className="font-bold">
                {affectedCount} produk perlu dicek perubahan HPP-nya
              </p>
              <p className="text-xs text-amber-900 mt-0.5">
                Ada pembaruan harga bahan atau resep sejak harga jual disimpan.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('daftar-jual')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Cek Harga Jual</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('bahan')}
          className="text-left bg-white border border-slate-200 hover:border-emerald-600/50 rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Data Bahan</span>
            <Package className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tabular-nums mt-2">
            {daftarBahan.length}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5 tabular-nums">
            <span>{bahanMentahCount} mentah</span>
            <span aria-hidden="true">·</span>
            <span>{bahanJadiCount} bahan jadi</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('resep')}
          className="text-left bg-white border border-slate-200 hover:border-emerald-600/50 rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Resep Produk</span>
            <BookOpen className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tabular-nums mt-2">
            {daftarResep.length}
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            {daftarResep.length > 0 ? 'HPP terhitung otomatis' : 'Belum ada resep tersimpan'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('daftar-jual')}
          className="text-left bg-white border border-slate-200 hover:border-emerald-600/50 rounded-2xl p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Harga Jual Tersimpan</span>
            <Tags className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tabular-nums mt-2">
            {daftarHargaJual.length}
          </div>
          <div className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5 tabular-nums">
            {affectedCount > 0 ? (
              <span className="font-semibold text-amber-700">{affectedCount} perlu dicek</span>
            ) : avgMargin !== null ? (
              <span>Rata-rata margin {avgMargin}%</span>
            ) : (
              <span>Belum ada harga tersimpan</span>
            )}
          </div>
        </button>
      </div>

      {/* Dashboard Panels: Harga Jual + Resep + Bahan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Harga Jual Tersimpan & Resep Produk */}
        <div className="lg:col-span-7 space-y-5">
          {/* Harga Jual Tersimpan */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">Harga Jual Tersimpan</h2>
              <button
                type="button"
                onClick={() => onNavigate('daftar-jual')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentHargaJual.length === 0 ? (
              <div className="px-5 py-8 text-center space-y-2">
                <p className="text-sm text-slate-600">Belum ada harga jual yang disimpan.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('kalkulator')}
                  className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Hitung harga jual pertama Anda
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentHargaJual.map((item) => {
                  const resepAda = daftarResep.find((r) => r.id === item.resepId);
                  const hppValid =
                    getHppTerkiniByResepId(item.resepId, daftarResep, daftarBahan, item.biayaLain) ??
                    item.hppTersimpan;
                  const selisih = Math.round(hppValid) - Math.round(item.hppTersimpan);
                  const berubah = Boolean(resepAda) && Math.abs(selisih) >= 1;
                  const laba = item.hargaJual - hppValid;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate('daftar-jual')}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {resepAda ? resepAda.nama : item.namaProduk}
                        </div>
                        <div className="text-xs mt-0.5 flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span className="text-slate-500">HPP {formatRupiah(hppValid)}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className={laba < 0 ? 'text-rose-600 font-semibold' : 'text-emerald-700 font-medium'}>
                            Laba {formatRupiah(laba)}
                          </span>
                          {berubah && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-amber-700 font-semibold">
                                HPP {selisih > 0 ? 'naik' : 'turun'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                          {formatRupiahBulat(item.hargaJual)}
                        </div>
                        <div className="text-[11px] text-slate-400">{item.tanggalSimpan}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Resep Produk */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">Resep Produk</h2>
              <button
                type="button"
                onClick={() => onNavigate('resep')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentResep.length === 0 ? (
              <div className="px-5 py-8 text-center space-y-2">
                <p className="text-sm text-slate-600">Belum ada resep produk tersimpan.</p>
                <button
                  type="button"
                  onClick={onAddResep}
                  className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Buat resep pertama Anda
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentResep.map((resep) => {
                  const totalModal = hitungTotalModalResep(resep, daftarBahan);
                  const hpp = resep.porsi > 0 ? totalModal / resep.porsi : 0;

                  return (
                    <div
                      key={resep.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {resep.nama}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 tabular-nums">
                          <span>{formatAngka(resep.porsi)} porsi</span>
                          <span aria-hidden="true">·</span>
                          <span>{resep.komposisi.length} bahan</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-700">
                            HPP {formatRupiah(hpp)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onHitungResep(resep.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Hitung
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Data Bahan Terbaru */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">Data Bahan</h2>
            <button
              type="button"
              onClick={() => onNavigate('bahan')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Kelola</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentBahan.length === 0 ? (
            <div className="px-5 py-8 text-center space-y-2">
              <p className="text-sm text-slate-600">Belum ada bahan yang dicatat.</p>
              <button
                type="button"
                onClick={onAddBahan}
                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Tambah bahan pertama Anda
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentBahan.map((bahan) => {
                const hargaUnit = getHargaSatuanTerkecil(bahan, daftarBahan);
                return (
                  <button
                    key={bahan.id}
                    type="button"
                    onClick={() => onNavigate('bahan')}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {bahan.nama}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {bahan.isBahanJadi ? 'Bahan Jadi' : 'Bahan Mentah'}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-emerald-700 tabular-nums">
                        {formatRupiah(hargaUnit)}
                      </div>
                      <div className="text-[11px] text-slate-400">per {bahan.satuanKecil}</div>
                    </div>
                  </button>
                );
              })}
              {daftarBahan.length > recentBahan.length && (
                <button
                  type="button"
                  onClick={() => onNavigate('bahan')}
                  className="w-full px-5 py-3 text-center text-xs font-semibold text-slate-600 hover:text-emerald-700 hover:bg-slate-50 transition-colors cursor-pointer tabular-nums"
                >
                  Lihat {daftarBahan.length - recentBahan.length} bahan lainnya
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
