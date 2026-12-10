import * as React from 'react';
import { cn } from '@/src/lib/utils';

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5',
        className
      )}
      {...props}
    />
  );
}

function isCoarsePointerDevice(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(pointer: coarse)').matches;
}

const baseInputClasses =
  'w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base sm:text-sm leading-normal text-slate-900 caret-blue-500 placeholder:text-slate-400 touch-manipulation focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500 dark:border-white/[0.12] dark:bg-[#0c0e12] dark:text-slate-100 dark:placeholder:text-slate-500 transition-colors';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, autoFocus, ...props }, ref) => (
  <input
    ref={ref}
    autoFocus={autoFocus && !isCoarsePointerDevice()}
    className={cn(baseInputClasses, className)}
    {...props}
  />
));
Input.displayName = 'Input';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select ref={ref} className={cn(baseInputClasses, className)} {...props}>
    {children}
  </select>
));
Select.displayName = 'Select';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, autoFocus, ...props }, ref) => (
  <textarea
    ref={ref}
    autoFocus={autoFocus && !isCoarsePointerDevice()}
    className={cn(baseInputClasses, 'min-h-[84px] resize-y', className)}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
