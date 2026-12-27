import { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ModalShell } from './ModalShell';

interface PWAInstallButtonProps {
  variant?: 'banner' | 'menu' | 'compact';
}

export function PWAInstallButton({ variant = 'banner' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'menu') {
      return (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-xs text-emerald-900">
          Aplikasi sudah terpasang di perangkat ini dan siap dipakai secara offline.
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (variant === 'banner') {
    return (
      <>
        <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 leading-tight truncate">
                Pasang CatatModal di HP
              </p>
              <p className="text-xs text-slate-600 mt-0.5 truncate">
                Praktis di layar utama & bisa offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Install di HP</span>
          </button>
        </div>

        <InstallGuideModal open={showGuide} isIOS={isIOS} onClose={() => setShowGuide(false)} />
      </>
    );
  }

  if (variant === 'compact') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install di HP</span>
        </button>

        <InstallGuideModal open={showGuide} isIOS={isIOS} onClose={() => setShowGuide(false)} />
      </>
    );
  }

  // Menu variant (inside Panduan & Data modal — always reachable!)
  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-950 text-sm font-semibold flex items-center gap-3 transition-colors cursor-pointer text-left"
      >
        <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="leading-tight">
            {isInstallable ? 'Install Aplikasi ke Perangkat' : 'Cara Install di HP / Laptop'}
          </div>
          <div className="text-xs font-normal text-emerald-800 mt-0.5">
            Pasang di layar utama agar praktis & bisa dipakai offline
          </div>
        </div>
      </button>

      <InstallGuideModal open={showGuide} isIOS={isIOS} onClose={() => setShowGuide(false)} />
    </>
  );
}

function InstallGuideModal({
  open,
  isIOS,
  onClose,
}: {
  open: boolean;
  isIOS: boolean;
  onClose: () => void;
}) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={isIOS ? 'Cara Install di iPhone / iPad' : 'Cara Install CatatModal'}
      subtitle="Setelah terpasang, aplikasi bisa dibuka dari layar utama dan tetap berjalan offline."
      maxWidthClass="max-w-md"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Mengerti
        </button>
      }
    >
      <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
        {isIOS ? (
          <ol className="list-decimal list-inside space-y-2.5">
            <li>
              Pastikan halaman ini dibuka menggunakan browser <strong className="text-slate-900">Safari</strong>.
            </li>
            <li>
              Ketuk ikon <strong className="text-slate-900">Bagikan (Share)</strong> di bagian bawah layar.
            </li>
            <li>
              Gulir ke bawah lalu pilih <strong className="text-slate-900">Tambah ke Layar Utama (Add to Home Screen)</strong>.
            </li>
            <li>
              Ketuk <strong className="text-slate-900">Tambah</strong> di pojok kanan atas.
            </li>
          </ol>
        ) : (
          <div className="space-y-3">
            <div>
              <p className="font-bold text-slate-900">Android (Chrome / Edge)</p>
              <p className="text-xs mt-1">
                Ketuk ikon titik tiga di pojok kanan atas browser, lalu pilih{' '}
                <strong className="text-slate-800">Tambahkan ke Layar Utama</strong> atau{' '}
                <strong className="text-slate-800">Install aplikasi</strong>.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100">
              <p className="font-bold text-slate-900">iPhone / iPad (Safari)</p>
              <p className="text-xs mt-1">
                Ketuk ikon <strong className="text-slate-800">Bagikan</strong> lalu pilih{' '}
                <strong className="text-slate-800">Tambah ke Layar Utama</strong>.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100">
              <p className="font-bold text-slate-900">Laptop / Komputer (Chrome / Edge)</p>
              <p className="text-xs mt-1">
                Klik ikon install di sisi kanan kolom alamat browser untuk memasangnya sebagai aplikasi desktop.
              </p>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
