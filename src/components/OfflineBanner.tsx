import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[64px] left-1/2 z-40 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-[#c59b5f]/40 bg-[#1b2028]/95 px-4 py-2 text-xs font-medium text-[#f5ede0] shadow-lg backdrop-blur-sm animate-panel md:bottom-5 no-print"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#e8d5b2]" />
      <span className="truncate">離線模式 · 目前顯示已快取行程與地圖</span>
    </div>
  );
}
