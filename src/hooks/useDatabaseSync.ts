import { useEffect, useState } from 'react';
import {
  db,
  DEFAULT_SETTINGS,
  initializeDatabase,
  syncRecurringTransactions,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getTodayDateString } from '@/src/lib/utils';
import type { AppSettings, ThemeMode } from '@/src/types/models';

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldUseDark = theme === 'dark' || (theme === 'system' && prefersDark);

  root.classList.toggle('dark', shouldUseDark);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', shouldUseDark ? '#090a0e' : '#f6f7f8');
  }

  try {
    localStorage.setItem('mylife-theme', theme);
  } catch {
    // Ignore storage quota errors for pre-paint mirror
  }
}

export function useDatabaseSync() {
  const [isReady, setIsReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    initializeDatabase()
      .then(() => {
        if (mounted) setIsReady(true);
      })
      .catch((err) => {
        if (mounted) {
          setInitError(err instanceof Error ? err.message : 'Failed to open local database');
          setIsReady(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const { data: settings } = useLiveQuery<AppSettings>(async () => {
    return (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
  }, []);

  const currentSettings = settings ?? DEFAULT_SETTINGS;
  const todayInTimezone = getTodayDateString(currentSettings.timezone);
  const [liveDate, setLiveDate] = useState<string>(() => todayInTimezone);

  useEffect(() => {
    const syncDate = () => {
      const nextDate = getTodayDateString(currentSettings.timezone);
      setLiveDate((prev) => (prev === nextDate ? prev : nextDate));
    };

    syncDate();
    const interval = window.setInterval(syncDate, 30_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncDate);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncDate);
    };
  }, [currentSettings.timezone]);

  useEffect(() => {
    if (!isReady) return;
    void syncRecurringTransactions(todayInTimezone).catch((err) => {
      console.error('Failed to sync recurring transactions:', err);
    });
  }, [isReady, todayInTimezone, liveDate]);

  useEffect(() => {
    applyThemeToDocument(currentSettings.theme);

    if (currentSettings.theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeToDocument('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [currentSettings.theme]);

  useEffect(() => {
    document.documentElement.lang = currentSettings.language;
    try {
      localStorage.setItem('mylife-lang', currentSettings.language);
    } catch {
      // Ignore storage quota errors
    }
  }, [currentSettings.language]);

  return {
    isReady,
    initError,
    settings: currentSettings,
  };
}
