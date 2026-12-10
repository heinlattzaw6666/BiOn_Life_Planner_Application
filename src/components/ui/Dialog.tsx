import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClassName?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClassName = 'max-w-lg',
}: DialogProps) {
  const [isKeyboardOpen, setIsKeyboardOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  React.useEffect(() => {
    if (!open || typeof window === 'undefined') {
      setIsKeyboardOpen(false);
      return;
    }

    const vv = window.visualViewport;
    if (!vv) return;

    const updateKeyboardState = () => {
      const isMobile = window.innerWidth < 640;
      setIsKeyboardOpen(isMobile && vv.height < window.innerHeight - 120);
    };

    updateKeyboardState();
    vv.addEventListener('resize', updateKeyboardState);
    vv.addEventListener('scroll', updateKeyboardState);
    return () => {
      vv.removeEventListener('resize', updateKeyboardState);
      vv.removeEventListener('scroll', updateKeyboardState);
    };
  }, [open]);

  const handleBodyFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const tag = target.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') return;
    window.setTimeout(() => {
      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 120);
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[60] flex justify-center sm:items-center sm:p-4',
        isKeyboardOpen ? 'items-start pt-2 px-2' : 'items-end'
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className={cn(
          'relative z-10 w-full border border-slate-200/90 bg-white dark:border-white/[0.09] dark:bg-[#111318] shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden',
          isKeyboardOpen ? 'rounded-2xl' : 'rounded-t-3xl sm:rounded-2xl',
          maxWidthClassName
        )}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-white/20" />
        </div>
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.07] px-5 py-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="dialog-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] -mr-2 -mt-1 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div
          onFocusCapture={handleBodyFocusCapture}
          className={cn(
            'flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4',
            isKeyboardOpen ? 'pb-48 sm:pb-4' : 'pb-safe'
          )}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
