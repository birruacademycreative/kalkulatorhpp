import { useCallback, useMemo, useRef, useState } from 'react';
import { BookOpen, Calculator, HelpCircle, Home, Package, Tags } from 'lucide-react';
import { BahanJadiModal } from './components/BahanJadiModal';
import { BahanModal } from './components/BahanModal';
import { BahanView } from './components/BahanView';
import { ConfirmModal } from './components/ConfirmModal';
import { DaftarJualView } from './components/DaftarJualView';
import { HelpBackupModal } from './components/HelpBackupModal';
import { HomeView } from './components/HomeView';
import { KalkulatorView } from './components/KalkulatorView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ResepModal } from './components/ResepModal';
import { ResepView } from './components/ResepView';
import { Toast } from './components/Toast';
import { useAppData } from './hooks/useAppData';
import type { BahanItem, DaftarJualItem, ResepItem, TabId, ToastState } from './types';
import { countAffectedSellingPrices, countBahanUsage, getInfoKonversi } from './utils/units';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: typeof Package }[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'bahan', label: 'Bahan', shortLabel: 'Bahan', icon: Package },
  { id: 'resep', label: 'Resep', shortLabel: 'Resep', icon: BookOpen },
  { id: 'kalkulator', label: 'Hitung', shortLabel: 'Hitung', icon: Calculator },
  { id: 'daftar-jual', label: 'Harga Jual', shortLabel: 'Jual', icon: Tags },
];

export default function App() {
  const {
    daftarBahan,
    setDaftarBahan,
    daftarResep,
    setDaftarResep,
    daftarHargaJual,
    setDaftarHargaJual,
    kalkulatorDrafts,
    saveDraftForResep,
    hasDemoData,
    clearAllData,
    loadDemoData,
    dismissDemoBanner,
    restoreFromBackup,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedResepId, setSelectedResepId] = useState<string>('');

  // Modal states
  const [bahanModalOpen, setBahanModalOpen] = useState(false);
  const [editingBahan, setEditingBahan] = useState<BahanItem | null>(null);
  const [bahanJadiModalOpen, setBahanJadiModalOpen] = useState(false);
  const [editingBahanJadi, setEditingBahanJadi] = useState<BahanItem | null>(null);
  const [resepModalOpen, setResepModalOpen] = useState(false);
  const [editingResep, setEditingResep] = useState<ResepItem | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpInitialTab, setHelpInitialTab] = useState<'panduan' | 'data'>('panduan');
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    variant: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);

  // Toast with optional Undo
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback(
    (
      pesan: string,
      tipe: 'sukses' | 'hapus' | 'info' = 'sukses',
      undo?: { label?: string; action: () => void }
    ) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        pesan,
        tipe,
        undoLabel: undo?.label,
        onUndo: undo?.action,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, undo ? 4500 : 2800);
    },
    []
  );

  const affectedCount = useMemo(
    () => countAffectedSellingPrices(daftarHargaJual, daftarResep, daftarBahan),
    [daftarHargaJual, daftarResep, daftarBahan]
  );

  const switchTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Bahan handlers ---
  const handleSaveBahan = (data: BahanItem, isEdit: boolean) => {
    const nextList = isEdit
      ? daftarBahan.map((b) => (b.id === data.id ? data : b))
      : [data, ...daftarBahan];
    setDaftarBahan(nextList);

    if (isEdit) {
      const affected = countAffectedSellingPrices(daftarHargaJual, daftarResep, nextList);
      if (affected > 0) {
        notify(
          `Harga diperbarui. Ada ${affected} produk di Harga Jual yang modalnya berubah.`,
          'info'
        );
      } else {
        notify('Data bahan berhasil diperbarui.');
      }
    } else {
      notify('Bahan baru berhasil ditambahkan.');
    }
  };

  const handleQuickUpdatePrice = (bahanId: string, newHargaBeli: number) => {
    const prevBahan = daftarBahan.find((b) => b.id === bahanId);
    if (!prevBahan || prevBahan.isBahanJadi) return;

    const info = getInfoKonversi(prevBahan.tipeSatuan);
    const totalSatuan = (prevBahan.jumlahBeli || 1) * info.faktor;
    const updated: BahanItem = {
      ...prevBahan,
      hargaBeli: newHargaBeli,
      hargaSatuanKecil: totalSatuan > 0 ? newHargaBeli / totalSatuan : 0,
    };

    const nextList = daftarBahan.map((b) => (b.id === bahanId ? updated : b));
    setDaftarBahan(nextList);

    const affected = countAffectedSellingPrices(daftarHargaJual, daftarResep, nextList);
    notify(
      affected > 0
        ? `Harga "${prevBahan.nama}" diperbarui. ${affected} produk perlu dicek di Harga Jual.`
        : `Harga "${prevBahan.nama}" diperbarui. Semua resep otomatis menyesuaikan.`,
      affected > 0 ? 'info' : 'sukses',
      {
        label: 'Urungkan',
        action: () =>
          setDaftarBahan((curr) => curr.map((b) => (b.id === bahanId ? prevBahan : b))),
      }
    );
  };

  const handleDeleteBahan = (bahan: BahanItem) => {
    const usage = countBahanUsage(bahan.id, daftarResep, daftarBahan);
    if (usage > 0) {
      notify(
        `"${bahan.nama}" sedang dipakai di ${usage} resep. Keluarkan dulu dari resep sebelum dihapus.`,
        'info'
      );
      return;
    }

    const prevSnapshot = daftarBahan;
    setDaftarBahan((curr) => curr.filter((b) => b.id !== bahan.id));
    notify(`"${bahan.nama}" dihapus.`, 'hapus', {
      label: 'Urungkan',
      action: () => setDaftarBahan(prevSnapshot),
    });
  };

  // --- Resep handlers ---
  const handleSaveResep = (data: ResepItem, isEdit: boolean) => {
    const nextResep = isEdit
      ? daftarResep.map((r) => (r.id === data.id ? data : r))
      : [data, ...daftarResep];
    setDaftarResep(nextResep);

    if (isEdit) {
      const affected = countAffectedSellingPrices(daftarHargaJual, nextResep, daftarBahan);
      notify(
        affected > 0
          ? `Resep diperbarui. Cek perubahan modal di tab Harga Jual.`
          : 'Resep produk berhasil diperbarui.',
        affected > 0 ? 'info' : 'sukses'
      );
    } else {
      notify('Resep produk baru berhasil disimpan.');
    }
  };

  const handleDuplicateResep = (resep: ResepItem) => {
    const copy: ResepItem = {
      ...resep,
      id: 'r_' + Date.now(),
      nama: `${resep.nama} (Salinan)`,
      komposisi: resep.komposisi.map((k) => ({ ...k })),
    };
    setDaftarResep((curr) => [copy, ...curr]);
    notify(`"${resep.nama}" berhasil disalin.`);
  };

  const handleDeleteResep = (resep: ResepItem) => {
    const prevSnapshot = daftarResep;
    setDaftarResep((curr) => curr.filter((r) => r.id !== resep.id));
    if (selectedResepId === resep.id) setSelectedResepId('');
    notify(`Resep "${resep.nama}" dihapus.`, 'hapus', {
      label: 'Urungkan',
      action: () => setDaftarResep(prevSnapshot),
    });
  };

  // --- Harga Jual handlers ---
  const handleSaveHargaJual = (item: DaftarJualItem) => {
    setDaftarHargaJual((curr) => {
      const idx = curr.findIndex((x) => x.resepId === item.resepId);
      if (idx !== -1) {
        const next = [...curr];
        next[idx] = item;
        return next;
      }
      return [item, ...curr];
    });
    notify(`Harga jual "${item.namaProduk}" tersimpan.`);
    switchTab('daftar-jual');
  };

  const handleDeleteHargaJual = (item: DaftarJualItem) => {
    const prevSnapshot = daftarHargaJual;
    setDaftarHargaJual((curr) => curr.filter((x) => x.id !== item.id));
    notify(`Harga jual "${item.namaProduk}" dihapus.`, 'hapus', {
      label: 'Urungkan',
      action: () => setDaftarHargaJual(prevSnapshot),
    });
  };

  const handleRecalculate = (item: DaftarJualItem) => {
    setSelectedResepId(item.resepId);
    saveDraftForResep(item.resepId, {
      biayaLain: item.biayaLain || 0,
      biayaLainDetail: item.biayaLainDetail,
      modeHitung: item.modeHitung || 'persen',
      persenUntung: item.modeHitung === 'persen' && item.targetPersen ? item.targetPersen : 50,
      targetHppPersen:
        item.modeHitung === 'kunci-hpp' && item.targetPersen ? item.targetPersen : 45,
      hargaManual: item.hargaJual || 15000,
      roundingMode: item.roundingMode || '1000',
      komisiOjolPersen: item.komisiOjolPersen ?? 20,
    });
    switchTab('kalkulator');
    notify('Sesuaikan harga lalu klik Perbarui di Daftar Harga Jual.', 'info');
  };

  const requestClearAll = () => {
    setConfirmState({
      title: 'Kosongkan semua data?',
      description:
        'Semua data bahan, resep, dan daftar harga jual di perangkat ini akan dihapus agar Anda bisa mulai dari nol.',
      confirmLabel: 'Ya, Kosongkan',
      variant: 'danger',
      onConfirm: () => {
        clearAllData();
        setSelectedResepId('');
        notify('Semua data berhasil dikosongkan. Silakan mulai isi data Anda.', 'info');
      },
    });
  };

  const requestLoadDemo = () => {
    setConfirmState({
      title: 'Muat ulang contoh demo?',
      description:
        'Data saat ini akan diganti dengan contoh awal (Ayam Goreng Kremes) untuk mencoba ulang cara kerja aplikasi.',
      confirmLabel: 'Muat Contoh',
      variant: 'primary',
      onConfirm: () => {
        loadDemoData();
        setSelectedResepId('');
        notify('Contoh demo berhasil dimuat.');
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: [Brand wordmark] — [4 nav links on desktop] — [1 primary action] */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 lg:h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => switchTab('home')}
            className="text-lg font-extrabold tracking-tight text-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            CatatModal
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-7 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              const showCount = item.id === 'daftar-jual' && affectedCount > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`relative h-full px-1 flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'font-bold text-emerald-800'
                      : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {showCount && (
                    <span className="text-xs font-bold text-amber-700 tabular-nums">
                      ({affectedCount})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700 rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => {
              setHelpInitialTab('panduan');
              setHelpOpen(true);
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Panduan & Data</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-8 lg:pb-10">
        {activeTab === 'home' && (
          <HomeView
            daftarBahan={daftarBahan}
            daftarResep={daftarResep}
            daftarHargaJual={daftarHargaJual}
            affectedCount={affectedCount}
            hasDemoData={hasDemoData}
            onNavigate={switchTab}
            onAddBahan={() => {
              setEditingBahan(null);
              setBahanModalOpen(true);
            }}
            onAddResep={() => {
              if (daftarBahan.length === 0) {
                notify('Isi Data Bahan dulu sebelum membuat resep.', 'info');
                switchTab('bahan');
                return;
              }
              setEditingResep(null);
              setResepModalOpen(true);
            }}
            onHitungResep={(resepId) => {
              setSelectedResepId(resepId);
              switchTab('kalkulator');
            }}
            onRequestClearDemo={requestClearAll}
            onDismissDemoBanner={dismissDemoBanner}
          />
        )}

        {activeTab === 'bahan' && (
          <BahanView
            daftarBahan={daftarBahan}
            daftarResep={daftarResep}
            hasDemoData={hasDemoData}
            onAddMentah={() => {
              setEditingBahan(null);
              setBahanModalOpen(true);
            }}
            onAddJadi={() => {
              if (!daftarBahan.some((b) => !b.isBahanJadi)) {
                notify('Tambahkan minimal 1 Bahan Mentah dulu sebelum membuat Bahan Jadi.', 'info');
                return;
              }
              setEditingBahanJadi(null);
              setBahanJadiModalOpen(true);
            }}
            onEditBahan={(bahan) => {
              if (bahan.isBahanJadi) {
                setEditingBahanJadi(bahan);
                setBahanJadiModalOpen(true);
              } else {
                setEditingBahan(bahan);
                setBahanModalOpen(true);
              }
            }}
            onQuickUpdatePrice={handleQuickUpdatePrice}
            onDeleteBahan={handleDeleteBahan}
            onRequestClearDemo={requestClearAll}
            onDismissDemoBanner={dismissDemoBanner}
          />
        )}

        {activeTab === 'resep' && (
          <ResepView
            daftarResep={daftarResep}
            daftarBahan={daftarBahan}
            onAddResep={() => {
              if (daftarBahan.length === 0) {
                notify('Isi Data Bahan dulu sebelum membuat resep.', 'info');
                switchTab('bahan');
                return;
              }
              setEditingResep(null);
              setResepModalOpen(true);
            }}
            onEditResep={(resep) => {
              setEditingResep(resep);
              setResepModalOpen(true);
            }}
            onDuplicateResep={handleDuplicateResep}
            onDeleteResep={handleDeleteResep}
            onHitungHarga={(resepId) => {
              setSelectedResepId(resepId);
              switchTab('kalkulator');
            }}
          />
        )}

        {activeTab === 'kalkulator' && (
          <KalkulatorView
            daftarResep={daftarResep}
            daftarBahan={daftarBahan}
            daftarHargaJual={daftarHargaJual}
            selectedResepId={selectedResepId}
            onSelectResep={setSelectedResepId}
            drafts={kalkulatorDrafts}
            onSaveDraft={saveDraftForResep}
            onSaveHargaJual={handleSaveHargaJual}
            onGoToResep={() => switchTab('resep')}
            onNotify={(msg, tipe) => notify(msg, tipe)}
          />
        )}

        {activeTab === 'daftar-jual' && (
          <DaftarJualView
            daftarHargaJual={daftarHargaJual}
            daftarResep={daftarResep}
            daftarBahan={daftarBahan}
            onRecalculate={handleRecalculate}
            onDelete={handleDeleteHargaJual}
            onGoToKalkulator={() => switchTab('kalkulator')}
            onNotify={(msg, tipe) => notify(msg, tipe)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto pb-20 lg:pb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-800">
              Created by : Rahmad Hidayat
            </p>
            <p className="text-xs text-emerald-700 font-medium">
              Belajar, Bertumbuh dan Berdampak!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setHelpInitialTab('data');
              setHelpOpen(true);
            }}
            className="text-xs font-semibold text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Backup / Ekspor Data
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation) */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const showCount = item.id === 'daftar-jual' && affectedCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-emerald-700 font-bold'
                    : 'text-slate-500 font-medium hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.shortLabel}
                  {showCount ? ` (${affectedCount})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <BahanModal
        open={bahanModalOpen}
        editingBahan={editingBahan}
        onClose={() => setBahanModalOpen(false)}
        onSave={handleSaveBahan}
      />

      <BahanJadiModal
        open={bahanJadiModalOpen}
        editingBahan={editingBahanJadi}
        allBahan={daftarBahan}
        onClose={() => setBahanJadiModalOpen(false)}
        onSave={handleSaveBahan}
      />

      <ResepModal
        open={resepModalOpen}
        editingResep={editingResep}
        allBahan={daftarBahan}
        onClose={() => setResepModalOpen(false)}
        onSave={handleSaveResep}
        onNotify={(msg, tipe) => notify(msg, tipe)}
      />

      <HelpBackupModal
        open={helpOpen}
        initialTab={helpInitialTab}
        onClose={() => setHelpOpen(false)}
        daftarBahan={daftarBahan}
        daftarResep={daftarResep}
        daftarHargaJual={daftarHargaJual}
        onRestoreBackup={restoreFromBackup}
        onRequestClearAll={requestClearAll}
        onRequestLoadDemo={requestLoadDemo}
        onNotify={(msg, tipe) => notify(msg, tipe)}
      />

      <ConfirmModal
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <OfflineIndicator />
    </div>
  );
}
