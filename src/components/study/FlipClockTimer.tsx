import { Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface FlipClockTimerProps {
  totalSeconds: number;
  isRunning: boolean;
  label?: string;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

function FlipUnit({
  value,
  unitLabel,
  large = false,
}: {
  value: string;
  unitLabel: string;
  large?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          'relative flex items-center justify-center rounded-2xl border border-slate-700/80 bg-[#14171f] text-slate-100 shadow-inner select-none overflow-hidden',
          large
            ? 'w-20 h-24 sm:w-36 sm:h-40 md:w-44 md:h-48'
            : 'w-16 h-20 sm:w-24 sm:h-28 md:w-28 md:h-32'
        )}
      >
        {/* Top subtle highlight */}
        <div
          className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none"
          aria-hidden="true"
        />
        {/* Flip seam hairline */}
        <div
          className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-black/70 z-10 pointer-events-none"
          aria-hidden="true"
        />
        {/* Side hinge notches */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-3 w-1 rounded-r bg-slate-800 z-10 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-1 rounded-l bg-slate-800 z-10 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className={cn(
            'font-mono-num font-bold tracking-tight leading-none z-0',
            large ? 'text-4xl sm:text-7xl md:text-8xl' : 'text-3xl sm:text-5xl md:text-6xl'
          )}
        >
          {value}
        </span>
      </div>
      <span className="text-[10px] sm:text-[11px] font-semibold tracking-widest text-slate-500 dark:text-slate-400">
        {unitLabel}
      </span>
    </div>
  );
}

export function FlipClockTimer({
  totalSeconds,
  isRunning,
  label,
  fullscreen = false,
  onToggleFullscreen,
}: FlipClockTimerProps) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return (
    <div
      className={cn(
        'relative rounded-2xl border border-slate-200/90 bg-slate-900 dark:border-[#232836] dark:bg-[#0b0d11] p-3.5 sm:p-7 flex flex-col items-center justify-center',
        fullscreen && 'p-5 sm:p-12'
      )}
    >
      <div className="w-full flex items-center justify-between gap-2 mb-4 sm:mb-5">
        <span className="text-xs font-medium text-slate-400 truncate">
          {label ?? (isRunning ? 'Session in progress' : 'Ready to focus')}
        </span>

        {onToggleFullscreen ? (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={fullscreen ? 'Exit focus screen' : 'Expand focus screen'}
            title={fullscreen ? 'Exit focus screen' : 'Expand focus screen'}
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-4">
        <FlipUnit value={hh} unitLabel="HOURS" large={fullscreen} />
        <span
          className={cn(
            'font-mono-num font-bold text-slate-500 pb-6',
            fullscreen ? 'text-3xl sm:text-6xl' : 'text-xl sm:text-4xl'
          )}
          aria-hidden="true"
        >
          :
        </span>
        <FlipUnit value={mm} unitLabel="MINUTES" large={fullscreen} />
        <span
          className={cn(
            'font-mono-num font-bold text-slate-500 pb-6',
            fullscreen ? 'text-3xl sm:text-6xl' : 'text-xl sm:text-4xl'
          )}
          aria-hidden="true"
        >
          :
        </span>
        <FlipUnit value={ss} unitLabel="SECONDS" large={fullscreen} />
      </div>
    </div>
  );
}
