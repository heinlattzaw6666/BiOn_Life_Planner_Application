import * as React from 'react';
import { Download, PlusSquare, Share, Smartphone } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'topbar' | 'settings';
}

export function PWAInstallButton({ variant = 'topbar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = React.useState(false);

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <Smartphone className="h-3.5 w-3.5" />
          <span>Installed (Standalone)</span>
        </span>
      );
    }
    return null;
  }

  const guideDialog = (
    <Dialog
      open={showGuide}
      onClose={() => setShowGuide(false)}
      title="Install BiOn on Home Screen"
      description="Add BiOn as a standalone offline app on your iPhone, iPad, or desktop."
    >
      <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
        {isIOS ? (
          <ol className="space-y-2.5 rounded-xl border border-slate-200/80 dark:border-[#232836] bg-slate-50/70 dark:bg-[#0e1117] p-3.5">
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white">
                1
              </span>
              <span>
                Open this page in <strong>Safari</strong> on your iPhone or iPad, then tap the{' '}
                <Share className="inline h-3.5 w-3.5 text-indigo-500 mx-0.5" />{' '}
                <strong>Share</strong> button in the bottom/top toolbar.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white">
                2
              </span>
              <span>
                Scroll down the share sheet and tap{' '}
                <PlusSquare className="inline h-3.5 w-3.5 text-indigo-500 mx-0.5" />{' '}
                <strong>Add to Home Screen</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white">
                3
              </span>
              <span>
                Tap <strong>Add</strong> in the top-right corner. Launch BiOn from your Home
                Screen icon anytime — even offline.
              </span>
            </li>
          </ol>
        ) : (
          <div className="space-y-2 rounded-xl border border-slate-200/80 dark:border-[#232836] bg-slate-50/70 dark:bg-[#0e1117] p-3.5">
            <p>
              <strong>Desktop (Chrome / Edge):</strong> Click the install icon in the browser
              address bar (top right) or browser menu → <strong>Install BiOn</strong>.
            </p>
            <p>
              <strong>iPhone / iPad (Safari):</strong> Tap <strong>Share</strong> →{' '}
              <strong>Add to Home Screen</strong>.
            </p>
          </div>
        )}

        <p className="text-[11px] text-amber-600 dark:text-amber-400">
          Note: On iPhone, Safari and the Home Screen app have separate local storage — export a
          JSON backup before switching so you can restore it right away.
        </p>

        <div className="flex justify-end pt-1">
          <Button variant="primary" size="sm" onClick={() => setShowGuide(false)}>
            Got it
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
          aria-label="Install BiOn App"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install App</span>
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
          aria-label="How to add BiOn to Home Screen"
        >
          <Smartphone className="h-3.5 w-3.5" />
          {variant === 'topbar' ? (
            <>
              <span className="sm:hidden">Install</span>
              <span className="hidden sm:inline">
                {isIOS ? 'Add to Home Screen' : 'Install Guide'}
              </span>
            </>
          ) : (
            <span>{isIOS ? 'Add to Home Screen' : 'Install Guide'}</span>
          )}
        </Button>
        {guideDialog}
      </>
    );
  }

  return null;
}
