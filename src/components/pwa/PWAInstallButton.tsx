import * as React from 'react';
import { Download, PlusSquare, Share, Smartphone } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';
import { getTranslations } from '@/src/lib/i18n';
import type { AppLanguage } from '@/src/types/models';

interface PWAInstallButtonProps {
  variant?: 'topbar' | 'settings';
  language?: AppLanguage;
}

export function PWAInstallButton({ variant = 'topbar', language = 'en' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = React.useState(false);
  const t = getTranslations(language);

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <Smartphone className="h-3.5 w-3.5" />
          <span>{t.pwa.installedStandalone}</span>
        </span>
      );
    }
    return null;
  }

  const guideDialog = (
    <Dialog
      open={showGuide}
      onClose={() => setShowGuide(false)}
      title={t.pwa.dialogTitle}
      description={t.pwa.dialogDesc}
    >
      <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
        {isIOS ? (
          <ol className="space-y-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0c0e12] p-3.5">
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-semibold text-white">
                1
              </span>
              <span>
                {t.pwa.iosStep1Prefix} <strong>{t.pwa.iosStep1Safari}</strong> {t.pwa.iosStep1Mid}{' '}
                <Share className="inline h-3.5 w-3.5 text-blue-500 mx-0.5" />{' '}
                <strong>{t.pwa.iosStep1Share}</strong> {t.pwa.iosStep1End}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-semibold text-white">
                2
              </span>
              <span>
                {t.pwa.iosStep2Prefix}{' '}
                <PlusSquare className="inline h-3.5 w-3.5 text-blue-500 mx-0.5" />{' '}
                <strong>{t.pwa.iosStep2Add}</strong>
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-semibold text-white">
                3
              </span>
              <span>
                {t.pwa.iosStep3Prefix} <strong>{t.pwa.iosStep3Add}</strong> {t.pwa.iosStep3End}
              </span>
            </li>
          </ol>
        ) : (
          <div className="space-y-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0c0e12] p-3.5">
            <p>
              <strong>{t.pwa.desktopLabel}</strong> {t.pwa.desktopText1}{' '}
              <strong>{t.pwa.desktopText2}</strong>.
            </p>
            <p>
              <strong>{t.pwa.iosLabel}</strong> <strong>{t.pwa.iosStep1Share}</strong> →{' '}
              <strong>{t.pwa.iosStep2Add}</strong>.
            </p>
          </div>
        )}

        <p className="text-[11px] text-amber-600 dark:text-amber-400">{t.pwa.iosNote}</p>

        <div className="flex justify-end pt-1">
          <Button variant="primary" size="sm" onClick={() => setShowGuide(false)}>
            {t.pwa.gotIt}
          </Button>
        </div>
      </div>
    </Dialog>
  );

  if (isInstallable) {
    return (
      <>
        <Button
          variant={variant === 'settings' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => void install()}
          aria-label={t.pwa.installApp}
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t.pwa.installApp}</span>
        </Button>
        {guideDialog}
      </>
    );
  }

  if (isIOS || variant === 'settings') {
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowGuide(true)}
          aria-label={t.pwa.dialogTitle}
        >
          <Smartphone className="h-3.5 w-3.5" />
          {variant === 'topbar' ? (
            <>
              <span className="sm:hidden">{t.pwa.installApp}</span>
              <span className="hidden sm:inline">
                {isIOS ? t.pwa.addToHomeScreen : t.pwa.installGuide}
              </span>
            </>
          ) : (
            <span>{isIOS ? t.pwa.addToHomeScreen : t.pwa.installGuide}</span>
          )}
        </Button>
        {guideDialog}
      </>
    );
  }

  return null;
}
