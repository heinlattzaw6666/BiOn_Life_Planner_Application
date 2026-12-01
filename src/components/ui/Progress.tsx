import { cn } from '@/src/lib/utils';

interface ProgressProps {
  value: number;
  className?: string;
  barClassName?: string;
  label?: string;
}

export function Progress({ value, className, barClassName, label }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1e2432]',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-transform duration-300 ease-out origin-left',
          barClassName
        )}
        style={{ transform: `scaleX(${clamped / 100})` }}
      />
    </div>
  );
}
