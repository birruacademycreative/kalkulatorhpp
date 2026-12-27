import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 lg:left-5 lg:translate-x-0 z-40 max-w-[calc(100%-2rem)]"
    >
      <div className="bg-amber-700 text-white px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>Mode Offline — Data tersimpan tetap aktif</span>
      </div>
    </div>
  );
}
