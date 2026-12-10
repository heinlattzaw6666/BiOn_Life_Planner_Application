import { Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import type { AppLanguage } from '@/src/types/models';

interface FlipClockTimerProps {
  totalSeconds: number;
  isRunning: boolean;
  label?: string;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
  language?: AppLanguage;
}

const FLIP_CLOCK_COPY: Record<
  AppLanguage,
  {
    inProgress: string;
    ready: string;
    expand: string;
    exit: string;
    hours: string;
    minutes: string;
    seconds: string;
  }
> = {
  en: {
    inProgress: 'Session in progress',
    ready: 'Ready to focus',
    expand: 'Expand focus screen',
    exit: 'Exit focus screen',
    hours: 'HOURS',
    minutes: 'MINUTES',
    seconds: 'SECONDS',
  },
  my: {
    inProgress: 'စာလေ့လာနေဆဲ',
    ready: 'စတင်ရန် အသင့်ဖြစ်ပါပြီ',
    expand: 'မျက်နှာပြင်အပြည့် ချဲ့မည်',
    exit: 'မျက်နှာပြင်အပြည့်မှ ထွက်မည်',
    hours: 'နာရီ',
    minutes: 'မိနစ်',
    seconds: 'စက္ကန့်',
  },
  ja: {
    inProgress: '学習セッション進行中',
    ready: '集中の準備完了',
    expand: '集中モードを拡大',
    exit: '集中モードを終了',
    hours: '時間',
    minutes: '分',
    seconds: '秒',
  },
};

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
  language = 'en',
}: FlipClockTimerProps) {
  const copy = FLIP_CLOCK_COPY[language] ?? FLIP_CLOCK_COPY.en;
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
        'relative rounded-2xl border border-slate-200/90 bg-slate-900 dark:border-white/[0.08] dark:bg-[#090a0e] p-3.5 sm:p-7 flex flex-col items-center justify-center',
        fullscreen && 'p-5 sm:p-12'
      )}
    >
      <div className="w-full flex items-center justify-between gap-2 mb-4 sm:mb-5">
        <span className="text-xs font-medium text-slate-400 truncate">
          {label ?? (isRunning ? copy.inProgress : copy.ready)}
        </span>

        {onToggleFullscreen ? (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={fullscreen ? copy.exit : copy.expand}
            title={fullscreen ? copy.exit : copy.expand}
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-4">
        <FlipUnit value={hh} unitLabel={copy.hours} large={fullscreen} />
        <span
          className={cn(
            'font-mono-num font-bold text-slate-500 pb-6',
            fullscreen ? 'text-3xl sm:text-6xl' : 'text-xl sm:text-4xl'
          )}
          aria-hidden="true"
        >
          :
        </span>
        <FlipUnit value={mm} unitLabel={copy.minutes} large={fullscreen} />
        <span
          className={cn(
            'font-mono-num font-bold text-slate-500 pb-6',
            fullscreen ? 'text-3xl sm:text-6xl' : 'text-xl sm:text-4xl'
          )}
          aria-hidden="true"
        >
          :
        </span>
        <FlipUnit value={ss} unitLabel={copy.seconds} large={fullscreen} />
      </div>
    </div>
  );
}
