import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AppLanguage, CurrencyCode, DateFormatMode, EventCategory } from '@/src/types/models';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getTodayDateString(timezone = 'Asia/Tokyo'): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(new Date()); // YYYY-MM-DD
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function getCurrentMonthPrefix(timezone = 'Asia/Tokyo'): string {
  return getTodayDateString(timezone).slice(0, 7); // YYYY-MM
}

export function isoToTimezoneDateString(
  isoString: string | null | undefined,
  timezone = 'Asia/Tokyo'
): string | null {
  if (!isoString) return null;
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return null;
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dt);
  } catch {
    return isoString.slice(0, 10);
  }
}

export function getAddDaysDateString(baseDate: string, daysToAdd: number): string {
  const [y, m, d] = baseDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  return dt.toISOString().slice(0, 10);
}

export function getHourInTimezone(timezone = 'Asia/Tokyo'): number {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    const parsed = Number.parseInt(hourStr, 10);
    return Number.isNaN(parsed) ? new Date().getHours() : parsed % 24;
  } catch {
    return new Date().getHours();
  }
}

export function getTimeBasedGreeting(timezone = 'Asia/Tokyo', language: AppLanguage = 'en'): string {
  const hour = getHourInTimezone(timezone);
  if (language === 'ja') {
    if (hour >= 5 && hour < 12) return 'おはようございます';
    if (hour >= 12 && hour < 18) return 'こんにちは';
    return 'こんばんは';
  }
  if (language === 'my') {
    if (hour >= 5 && hour < 12) return 'မင်္ဂလာနံနက်ခင်းပါ';
    if (hour >= 12 && hour < 18) return 'မင်္ဂလာနေ့လယ်ခင်းပါ';
    return 'မင်္ဂလာညနေခင်းပါ';
  }
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const MYANMAR_WEEKDAYS_SHORT = ['နွေ', 'လာ', 'ဂါ', 'ဟူး', 'တေး', 'ကြာ', 'နေ'] as const;

export function formatDisplayDate(
  dateStr: string,
  dateFormat: DateFormatMode = 'ja-JP',
  timezone = 'Asia/Tokyo',
  language?: AppLanguage
): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

  if (dateFormat === 'iso') {
    return dateStr;
  }

  if (dateFormat === 'dd/MM/yyyy') {
    const weekday =
      language === 'my'
        ? MYANMAR_WEEKDAYS_SHORT[dateObj.getUTCDay()]
        : new Intl.DateTimeFormat(language === 'ja' ? 'ja-JP' : 'en-US', {
            timeZone: timezone,
            weekday: 'short',
          }).format(dateObj);
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y} (${weekday})`;
  }

  if (dateFormat === 'ja-JP' || dateFormat === 'ko-KR' || dateFormat === 'th-TH') {
    return new Intl.DateTimeFormat(dateFormat, {
      timeZone: timezone,
      year: 'numeric',
      month: dateFormat === 'th-TH' ? 'short' : 'long',
      day: 'numeric',
      weekday: 'short',
    }).format(dateObj);
  }

  if (dateFormat === 'en-GB') {
    return new Intl.DateTimeFormat(language === 'my' ? 'my-MM' : 'en-GB', {
      timeZone: timezone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(dateObj);
  }

  return new Intl.DateTimeFormat(language === 'my' ? 'my-MM' : language === 'ja' ? 'ja-JP' : 'en-US', {
    timeZone: timezone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dateObj);
}

export function formatShortDate(
  dateStr: string,
  dateFormat: DateFormatMode = 'ja-JP',
  language?: AppLanguage
): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

  if (dateFormat === 'iso') {
    return dateStr;
  }
  if (dateFormat === 'dd/MM/yyyy') {
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  }
  if (dateFormat === 'ja-JP' || dateFormat === 'ko-KR' || dateFormat === 'th-TH') {
    return new Intl.DateTimeFormat(dateFormat, {
      timeZone: 'UTC',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
    }).format(dateObj);
  }
  if (dateFormat === 'en-GB') {
    return new Intl.DateTimeFormat(language === 'my' ? 'my-MM' : 'en-GB', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
    }).format(dateObj);
  }
  return new Intl.DateTimeFormat(language === 'my' ? 'my-MM' : language === 'ja' ? 'ja-JP' : 'en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  }).format(dateObj);
}

export function isZeroDecimalCurrency(currency: CurrencyCode): boolean {
  return currency === 'JPY' || currency === 'KRW' || currency === 'MMK';
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'JPY'): string {
  const localeMap: Record<CurrencyCode, string> = {
    JPY: 'ja-JP',
    MMK: 'en-US',
    KRW: 'ko-KR',
    THB: 'th-TH',
    USD: 'en-US',
    EUR: 'de-DE',
  };
  return new Intl.NumberFormat(localeMap[currency] ?? 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: isZeroDecimalCurrency(currency) ? 0 : 2,
  }).format(amount);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export const EVENT_CATEGORY_COLORS: Record<string, string> = {
  School: '#3b82f6',
  'Part-time Work': '#10b981',
  Study: '#6366f1',
  Personal: '#8b5cf6',
  'Important Deadline': '#ef4444',
};

const CUSTOM_EVENT_COLOR_PALETTE = [
  '#0ea5e9',
  '#14b8a6',
  '#f59e0b',
  '#ec4899',
  '#f97316',
  '#06b6d4',
  '#84cc16',
  '#a855f7',
] as const;

export function getEventCategoryColor(category: EventCategory): string {
  const preset = EVENT_CATEGORY_COLORS[category];
  if (preset) return preset;
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return CUSTOM_EVENT_COLOR_PALETTE[hash % CUSTOM_EVENT_COLOR_PALETTE.length];
}
