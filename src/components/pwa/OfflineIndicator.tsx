import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';
import { getTranslations } from '@/src/lib/i18n';
import type { AppLanguage } from '@/src/types/models';

interface OfflineIndicatorProps {
  language?: AppLanguage;
}

export function OfflineIndicator({ language = 'en' }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();
  const t = getTranslations(language);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 z-40 max-w-[calc(100vw-6rem)] flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/95 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-sm"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{t.common.offlineBanner}</span>
    </div>
  );
}
