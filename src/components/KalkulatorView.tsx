import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
} from 'lucide-react';
import type {
  BahanItem,
  BiayaLainDetail,
  DaftarJualItem,
  KalkulatorDraft,
  ModeHitung,
  ResepItem,
  RoundingMode,
} from '../types';
import {
  applyRounding,
  formatAngka,
  formatInputRibuan,
  formatRupiah,
  formatRupiahBulat,
  formatTanggalSekarang,
  hitungHargaOjol,
  hitungTotalModalResep,
  parseAngkaRibuan,
} from '../utils/units';

interface KalkulatorViewProps {
  daftarResep: ResepItem[];
  daftarBahan: BahanItem[];
  daftarHargaJual: DaftarJualItem[];
  selectedResepId: string;
  onSelectResep: (resepId: string) => void;
  drafts: Record<string, KalkulatorDraft>;
  onSaveDraft: (resepId: string, draft: KalkulatorDraft) => void;
  onSaveHargaJual: (item: DaftarJualItem) => void;
  onGoToResep: () => void;
  onNotify: (pesan: string, tipe?: 'sukses' | 'hapus' | 'info') => void;
}

const EMPTY_DETAIL: BiayaLainDetail = {
  kemasan: 0,
  label: 0,
  energi: 0,
  lainnya: 0,
};

export function KalkulatorView({
  daftarResep,
  daftarBahan,
  daftarHargaJual,
  selectedResepId,
  onSelectResep,
  drafts,
  onSaveDraft,
  onSaveHargaJual,
  onGoToResep,
  onNotify,
}: KalkulatorViewProps) {
  const activeResep = useMemo(
    () => daftarResep.find((r) => r.id === selectedResepId) || daftarResep[0] || null,
    [daftarResep, selectedResepId]
  );

  const [biayaLainStr, setBiayaLainStr] = useState('0');
  const [showRincianBiaya, setShowRincianBiaya] = useState(false);
  const [biayaDetail, setBiayaDetail] = useState<BiayaLainDetail>(EMPTY_DETAIL);
  const [modeHitung, setModeHitung] = useState<ModeHitung>('persen');
  const [persenUntung, setPersenUntung] = useState('50');
  const [targetHppPersen, setTargetHppPersen] = useState('45');
  const [hargaManualStr, setHargaManualStr] = useState('15.000');
  const [roundingMode, setRoundingMode] = useState<RoundingMode>('1000');
  const [komisiOjol, setKomisiOjol] = useState<number>(20);
  const [showOjol, setShowOjol] = useState(false);
  const [simulasiPorsi, setSimulasiPorsi] = useState(20);
  const loadedResepIdRef = useRef<string | null>(null);

  // Sync draft/saved settings when switching recipe
  useEffect(() => {
    if (!activeResep) return;
    loadedResepIdRef.current = null;
    if (selectedResepId !== activeResep.id) {
      onSelectResep(activeResep.id);
    }

    const draft = drafts[activeResep.id];
    const saved = daftarHargaJual.find((d) => d.resepId === activeResep.id);

    if (draft) {
      setBiayaLainStr(Math.round(draft.biayaLain || 0).toLocaleString('id-ID'));
      setBiayaDetail(draft.biayaLainDetail || EMPTY_DETAIL);
      setModeHitung(draft.modeHitung || 'persen');
      setPersenUntung(String(draft.persenUntung ?? 50));
      setTargetHppPersen(String(draft.targetHppPersen ?? 45));
      setHargaManualStr(Math.round(draft.hargaManual || 15000).toLocaleString('id-ID'));
      setRoundingMode(draft.roundingMode || '1000');
      setKomisiOjol(draft.komisiOjolPersen ?? 20);
    } else if (saved) {
      setBiayaLainStr(Math.round(saved.biayaLain || 0).toLocaleString('id-ID'));
      setBiayaDetail(saved.biayaLainDetail || EMPTY_DETAIL);
      setModeHitung(saved.modeHitung || 'persen');
      if (saved.modeHitung === 'kunci-hpp' && saved.targetPersen) {
        setTargetHppPersen(String(saved.targetPersen));
      } else if (saved.modeHitung === 'persen' && saved.targetPersen) {
        setPersenUntung(String(saved.targetPersen));
      }
      setHargaManualStr(Math.round(saved.hargaJual || 15000).toLocaleString('id-ID'));
      setRoundingMode(saved.roundingMode || '1000');
      setKomisiOjol(saved.komisiOjolPersen ?? 20);
    } else {
      setBiayaLainStr('0');
      setBiayaDetail(EMPTY_DETAIL);
      setModeHitung('persen');
      setPersenUntung('50');
      setTargetHppPersen('45');
      setHargaManualStr('15.000');
      setRoundingMode('1000');
      setKomisiOjol(20);
    }
    const timer = window.setTimeout(() => {
      loadedResepIdRef.current = activeResep.id;
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeResep?.id]);

  // Persist draft edits smoothly only after active recipe state has hydrated
  useEffect(() => {
    if (!activeResep || loadedResepIdRef.current !== activeResep.id) return;
    onSaveDraft(activeResep.id, {
      biayaLain: parseAngkaRibuan(biayaLainStr),
      biayaLainDetail: biayaDetail,
      modeHitung,
      persenUntung: parseFloat(persenUntung) || 0,
      targetHppPersen: parseFloat(targetHppPersen) || 45,
      hargaManual: parseAngkaRibuan(hargaManualStr),
      roundingMode,
      komisiOjolPersen: komisiOjol,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    biayaLainStr,
    biayaDetail,
    modeHitung,
    persenUntung,
    targetHppPersen,
    hargaManualStr,
    roundingMode,
    komisiOjol,
  ]);

  const handleDetailChange = (field: keyof BiayaLainDetail, rawVal: string) => {
    const numeric = parseAngkaRibuan(rawVal);
    const nextDetail = { ...biayaDetail, [field]: numeric };
    setBiayaDetail(nextDetail);
    const sum = nextDetail.kemasan + nextDetail.label + nextDetail.energi + nextDetail.lainnya;
    setBiayaLainStr(sum > 0 ? Math.round(sum).toLocaleString('id-ID') : '0');
  };

  if (!activeResep) {
    return (
      <div className="animate-view-in space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Hitung Harga Jual</h1>
          <p className="text-sm text-slate-500 mt-1">
            Tentukan harga jual terbaik dan simulasi keuntungan harian Anda.
          </p>
        </div>

        <div className="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">Belum ada resep produk untuk dihitung</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Buat minimal 1 resep produk di menu Resep terlebih dahulu agar harga jualnya bisa dihitung di sini.
          </p>
          <button
            type="button"
            onClick={onGoToResep}
            className="mt-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
          >
            Buka Menu Resep
          </button>
        </div>
      </div>
    );
  }

  const totalModalResep = hitungTotalModalResep(activeResep, daftarBahan);
  const hppBahanPerPorsi = activeResep.porsi > 0 ? totalModalResep / activeResep.porsi : 0;
  const biayaLain = parseAngkaRibuan(biayaLainStr);
  const hppFinal = hppBahanPerPorsi + biayaLain;

  let rawHargaJual = 0;
  if (modeHitung === 'persen') {
    const p = parseFloat(persenUntung) || 0;
    rawHargaJual = hppFinal + hppFinal * (p / 100);
  } else if (modeHitung === 'kunci-hpp') {
    const target = parseFloat(targetHppPersen) || 0;
    rawHargaJual = target > 0 && target < 100 ? hppFinal / (target / 100) : 0;
  } else {
    rawHargaJual = parseAngkaRibuan(hargaManualStr);
  }

  const hargaJualFinal =
    modeHitung === 'rupiah' ? Math.round(rawHargaJual) : applyRounding(rawHargaJual, roundingMode);
  const isRounded =
    modeHitung !== 'rupiah' &&
    roundingMode !== 'none' &&
    Math.abs(hargaJualFinal - Math.round(rawHargaJual)) > 0;

  const labaKotor = hargaJualFinal - hppFinal;
  const markupPersen = hppFinal > 0 ? (labaKotor / hppFinal) * 100 : 0;
  const marginDariJual = hargaJualFinal > 0 ? (labaKotor / hargaJualFinal) * 100 : 0;
  const porsiHppDariJual = hargaJualFinal > 0 ? (hppFinal / hargaJualFinal) * 100 : 0;
  const isRugi = hargaJualFinal < hppFinal && hppFinal > 0;
  const isTipis = !isRugi && marginDariJual < 20 && hargaJualFinal > 0;

  const barHppWidth = Math.max(0, Math.min(100, porsiHppDariJual));
  const hargaOjol = hitungHargaOjol(hargaJualFinal, komisiOjol);

  // Daily & monthly profit simulation
  const modalHarian = hppFinal * simulasiPorsi;
  const omzetHarian = hargaJualFinal * simulasiPorsi;
  const labaHarian = labaKotor * simulasiPorsi;
  const labaBulanan = labaHarian * 30;

  const handleSave = () => {
    if (hargaJualFinal <= 0) {
      onNotify('Harga jual harus lebih dari Rp 0.', 'hapus');
      return;
    }
    const existing = daftarHargaJual.find((d) => d.resepId === activeResep.id);
    const hasDetail =
      biayaDetail.kemasan + biayaDetail.label + biayaDetail.energi + biayaDetail.lainnya > 0;

    onSaveHargaJual({
      id: existing?.id || 'dj_' + Date.now(),
      resepId: activeResep.id,
      namaProduk: activeResep.nama,
      biayaLain,
      biayaLainDetail: hasDetail ? biayaDetail : undefined,
      hppTersimpan: Math.round(hppFinal * 100) / 100,
      hargaJual: Math.round(hargaJualFinal),
      modeHitung,
      targetPersen:
        modeHitung === 'persen'
          ? parseFloat(persenUntung) || 0
          : modeHitung === 'kunci-hpp'
            ? parseFloat(targetHppPersen) || 0
            : undefined,
      roundingMode,
      komisiOjolPersen: komisiOjol,
      tanggalSimpan: formatTanggalSekarang(),
    });
  };

  const existingSaved = daftarHargaJual.find((d) => d.resepId === activeResep.id);

  return (
    <div className="animate-view-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Hitung Harga Jual</h1>
        <p className="text-sm text-slate-500 mt-1">
          Atur biaya kemasan, target untung, dan pembulatan harga yang pas di pembeli.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-6">
          {/* 1. Pilih Produk */}
          <div className="space-y-2.5">
            <label htmlFor="pilih-produk" className="block text-sm font-bold text-slate-900">
              1. Pilih Produk
            </label>
            <select
              id="pilih-produk"
              value={activeResep.id}
              onChange={(e) => onSelectResep(e.target.value)}
              className="ui-select w-full min-h-[48px] bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 cursor-pointer"
            >
              {daftarResep.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nama}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
              <span className="tabular-nums">
                Modal 1 resep ({formatAngka(activeResep.porsi)} porsi):{' '}
                <strong className="text-slate-900">{formatRupiah(totalModalResep)}</strong>
              </span>
              <span className="tabular-nums">
                HPP bahan / porsi:{' '}
                <strong className="text-emerald-700 text-sm">{formatRupiah(hppBahanPerPorsi)}</strong>
              </span>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* 2. Biaya Kemasan / Gas */}
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <label htmlFor="biaya-lain" className="block text-sm font-bold text-slate-900">
                  2. Biaya Kemasan, Stiker & Gas / Porsi
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Opsional. Isi langsung totalnya atau klik rincian untuk bantu hitung.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRincianBiaya((v) => !v)}
                className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-700 hover:bg-emerald-50 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{showRincianBiaya ? 'Tutup Rincian' : 'Rincian'}</span>
                {showRincianBiaya ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                Rp
              </span>
              <input
                id="biaya-lain"
                type="text"
                inputMode="numeric"
                value={biayaLainStr}
                onChange={(e) => {
                  setBiayaLainStr(formatInputRibuan(e.target.value));
                  setBiayaDetail(EMPTY_DETAIL);
                }}
                placeholder="0"
                className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-base font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>

            {showRincianBiaya && (
              <div className="grid grid-cols-2 gap-3 pt-1.5 pb-1">
                {([
                  { key: 'kemasan', label: 'Box / Plastik / Cup' },
                  { key: 'label', label: 'Stiker / Sendok / Tisu' },
                  { key: 'energi', label: 'Gas / Listrik / Air' },
                  { key: 'lainnya', label: 'Biaya Lainnya' },
                ] as const).map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs text-slate-600 mb-1">{field.label}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-semibold">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={
                          biayaDetail[field.key]
                            ? biayaDetail[field.key].toLocaleString('id-ID')
                            : ''
                        }
                        onChange={(e) => handleDetailChange(field.key, e.target.value)}
                        placeholder="0"
                        className="w-full min-h-[40px] bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-sm font-semibold tabular-nums text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-1 text-sm">
              <span className="text-slate-600 font-medium">Total modal bersih / porsi</span>
              <span className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatRupiah(hppFinal)}
              </span>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* 3. Cara Hitung Harga Jual */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              3. Cara Tentukan Harga Jual
            </label>

            <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
              {([
                { id: 'persen', label: 'Untung (%)' },
                { id: 'kunci-hpp', label: 'Kunci HPP (%)' },
                { id: 'rupiah', label: 'Harga Manual' },
              ] as const).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setModeHitung(mode.id)}
                  className={`flex-1 min-h-[42px] px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    modeHitung === mode.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {modeHitung === 'persen' && (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs text-slate-500">
                  Tambahkan persentase keuntungan di atas modal (markup). Misal 100% berarti harga jual 2x lipat modal.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[30, 50, 75, 100].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPersenUntung(String(val))}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                        parseFloat(persenUntung) === val
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      +{val}%{val === 100 ? ' (2x)' : ''}
                    </button>
                  ))}
                </div>
                <div className="relative max-w-xs">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0"
                    value={persenUntung}
                    onChange={(e) => setPersenUntung(e.target.value)}
                    aria-label="Persentase keuntungan"
                    className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl pl-4 pr-10 py-2.5 text-base font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
                    %
                  </span>
                </div>
              </div>
            )}

            {modeHitung === 'kunci-hpp' && (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs text-slate-500">
                  Atur porsi modal HPP dari harga jual. Di kuliner umumnya HPP dijaga sekitar 35% sampai 45%.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[35, 40, 45, 50].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTargetHppPersen(String(val))}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                        parseFloat(targetHppPersen) === val
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      HPP {val}%
                    </button>
                  ))}
                </div>
                <div className="relative max-w-xs">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="1"
                    max="99"
                    value={targetHppPersen}
                    onChange={(e) => setTargetHppPersen(e.target.value)}
                    aria-label="Target persentase HPP"
                    className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl pl-4 pr-10 py-2.5 text-base font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
                    %
                  </span>
                </div>
              </div>
            )}

            {modeHitung === 'rupiah' && (
              <div className="space-y-2 pt-1">
                <p className="text-xs text-slate-500">
                  Masukkan harga jual pasar atau rencana Anda untuk langsung cek apakah masih untung.
                </p>
                <div className="relative max-w-xs">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={hargaManualStr}
                    onChange={(e) => setHargaManualStr(formatInputRibuan(e.target.value))}
                    aria-label="Harga jual manual"
                    className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-base font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Pembulatan Harga Cantik */}
          {modeHitung !== 'rupiah' && (
            <>
              <hr className="border-slate-100" />
              <div className="space-y-2.5">
                <label className="block text-sm font-bold text-slate-900">
                  4. Pembulatan Harga Cantik
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'none', label: 'Tanpa Bulat' },
                    { id: '500', label: 'Ke Rp 500' },
                    { id: '1000', label: 'Ke Rp 1.000' },
                    { id: '900', label: 'Akhir .900' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRoundingMode(opt.id)}
                      className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        roundingMode === opt.id
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Sticky Live Result & Simulator */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          {/* Result Card */}
          <div className="bg-emerald-800 text-white rounded-2xl p-5 space-y-5 shadow-sm">
            <div>
              <div className="text-xs font-medium text-emerald-100">
                Rekomendasi harga jual / porsi
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums mt-1">
                {formatRupiahBulat(hargaJualFinal)}
              </div>
              {isRounded && (
                <div className="text-xs text-emerald-200 mt-1 tabular-nums">
                  Hitungan asli {formatRupiah(rawHargaJual)}, dibulatkan ke atas agar mudah kembalian.
                </div>
              )}
            </div>

            {/* Proportional Cost vs Profit Bar */}
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-full bg-emerald-950/50 overflow-hidden flex">
                <div
                  className={`h-full transition-all duration-200 ${
                    isRugi ? 'bg-rose-400' : 'bg-amber-300'
                  }`}
                  style={{ width: `${barHppWidth}%` }}
                />
                {!isRugi && (
                  <div
                    className="h-full bg-emerald-300 transition-all duration-200"
                    style={{ width: `${100 - barHppWidth}%` }}
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-emerald-100 tabular-nums">
                <span>Modal HPP {Math.round(porsiHppDariJual)}%</span>
                <span>Laba Kotor {Math.round(Math.max(0, marginDariJual))}%</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/15">
              <div>
                <div className="text-xs text-emerald-200">Laba Kotor / Porsi</div>
                <div
                  className={`text-lg font-bold tabular-nums mt-0.5 ${
                    isRugi ? 'text-rose-200' : 'text-amber-300'
                  }`}
                >
                  {formatRupiah(labaKotor)}
                </div>
              </div>
              <div>
                <div className="text-xs text-emerald-200">Untung dari Modal</div>
                <div className="text-lg font-bold tabular-nums mt-0.5">
                  {Math.round(markupPersen * 10) / 10}%
                </div>
              </div>
            </div>

            {isRugi && (
              <div className="bg-rose-600 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Harga jual di bawah modal HPP. Naikkan harga agar tidak rugi.</span>
              </div>
            )}

            {isTipis && (
              <div className="bg-amber-500/25 border border-amber-300/40 text-amber-100 text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-300" />
                <span>Margin di bawah 20%. Pertimbangkan biaya operasional lain seperti sewa atau tenaga.</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BookmarkCheck className="w-4 h-4 text-emerald-700" />
              <span>
                {existingSaved ? 'Perbarui di Daftar Harga Jual' : 'Simpan ke Daftar Harga Jual'}
              </span>
            </button>
          </div>

          {/* Helper: Harga Jual Aplikasi Pesan Antar */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowOjol((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-slate-900">
                  Cek Harga Aplikasi Ojol / Marketplace
                </div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {komisiOjol}% komisi · Saran harga {formatRupiahBulat(hargaOjol)}
                </div>
              </div>
              {showOjol ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>

            {showOjol && (
              <div className="px-5 pb-4 pt-2 border-t border-slate-100 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Agar uang bersih yang diterima tetap sama seperti jual langsung setelah potongan komisi aplikasi.
                </p>
                <div className="flex items-center gap-2">
                  {[15, 20, 25, 30].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setKomisiOjol(pct)}
                      className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                        komisiOjol === pct
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between text-sm pt-1">
                  <span className="text-slate-600">Harga pasang di aplikasi</span>
                  <span className="font-extrabold text-emerald-700 tabular-nums text-base">
                    {formatRupiahBulat(hargaOjol)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Profit Simulator */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Simulasi Jualan Harian</h2>
                <p className="text-xs text-slate-500">Perkiraan jika laku per hari</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSimulasiPorsi((p) => Math.max(1, p - 5))}
                  aria-label="Kurangi jumlah porsi simulasi"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[44px] text-center text-sm font-bold tabular-nums text-slate-900">
                  {simulasiPorsi}
                </span>
                <button
                  type="button"
                  onClick={() => setSimulasiPorsi((p) => p + 5)}
                  aria-label="Tambah jumlah porsi simulasi"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              {[10, 20, 30, 50].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSimulasiPorsi(val)}
                  className={`flex-1 min-h-[32px] rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    simulasiPorsi === val
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {val} porsi
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100 text-xs pt-1">
              <div className="flex justify-between py-2 tabular-nums">
                <span className="text-slate-500">Modal per hari</span>
                <span className="font-semibold text-slate-800">{formatRupiahBulat(modalHarian)}</span>
              </div>
              <div className="flex justify-between py-2 tabular-nums">
                <span className="text-slate-500">Omzet per hari</span>
                <span className="font-semibold text-slate-800">{formatRupiahBulat(omzetHarian)}</span>
              </div>
              <div className="flex justify-between py-2 tabular-nums">
                <span className="text-slate-700 font-semibold">Laba kotor per hari</span>
                <span className={`font-bold ${isRugi ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {formatRupiahBulat(labaHarian)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 text-sm tabular-nums">
                <span className="text-slate-900 font-bold">Estimasi 30 hari</span>
                <span className={`font-extrabold ${isRugi ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {formatRupiahBulat(labaBulanan)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
