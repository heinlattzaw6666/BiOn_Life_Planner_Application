import * as React from 'react';
import { cn } from '@/src/lib/utils';

interface ProgressProps {
  value: number;
  className?: string;
  barClassName?: string;
  label?: string;
}

export function Progress({ value, className, barClassName, label }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const [displayRatio, setDisplayRatio] = React.useState(0);

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDisplayRatio(clamped / 100);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [clamped]);

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-transform duration-500 ease-out origin-left',
          barClassName
        )}
        style={{ transform: `scaleX(${displayRatio})` }}
      />
    </div>
  );
}
