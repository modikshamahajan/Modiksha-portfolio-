import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[#FDE68A] bg-[#FEF3C7] px-4 py-2 text-xs font-medium text-[#92400E]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>You are offline. Saved bookings and schedules remain available on this device.</span>
      </div>
    </div>
  );
}
