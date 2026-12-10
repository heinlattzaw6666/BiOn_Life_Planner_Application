import type { AppLanguage, HolidayCountry } from '@/src/types/models';

export type HolidayKind = 'public' | 'observance';

export interface LocalizedHolidayName {
  en: string;
  my: string;
  ja: string;
}

export interface GlobalHoliday {
  id: string;
  date: string; // YYYY-MM-DD
  country: HolidayCountry;
  kind: HolidayKind;
  name: LocalizedHolidayName;
}

export const ALL_HOLIDAY_COUNTRIES: HolidayCountry[] = ['en', 'ja', 'my'];

export function resolveHolidayCalendars(calendars?: HolidayCountry[]): HolidayCountry[] {
  if (calendars === undefined) {
    return ALL_HOLIDAY_COUNTRIES;
  }
  const set = new Set(calendars);
  return ALL_HOLIDAY_COUNTRIES.filter((c) => set.has(c));
}

export function getHolidayLocalizedName(holiday: GlobalHoliday, language: AppLanguage): string {
  return holiday.name[language] ?? holiday.name.en;
}

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

function formatYmd(year: number, monthOneBased: number, day: number): string {
  return `${year}-${pad2(monthOneBased)}-${pad2(day)}`;
}

function getDayOfWeek(year: number, monthOneBased: number, day: number): number {
  return new Date(Date.UTC(year, monthOneBased - 1, day)).getUTCDay(); // 0=Sun..6=Sat
}

function getNthWeekdayOfMonth(
  year: number,
  monthOneBased: number,
  weekday: number,
  nth: number
): number {
  const firstDow = getDayOfWeek(year, monthOneBased, 1);
  const offset = (weekday - firstDow + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

function getLastWeekdayOfMonth(year: number, monthOneBased: number, weekday: number): number {
  const daysInMonth = new Date(Date.UTC(year, monthOneBased, 0)).getUTCDate();
  const lastDow = getDayOfWeek(year, monthOneBased, daysInMonth);
  const offset = (lastDow - weekday + 7) % 7;
  return daysInMonth - offset;
}

function addDaysYmd(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

// --- JAPAN (国民の祝日 + Cultural Observances) ---

function getJapanVernalEquinoxDay(year: number): number {
  if (year >= 1980 && year <= 2099) {
    return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  }
  return 20;
}

function getJapanAutumnalEquinoxDay(year: number): number {
  if (year >= 1980 && year <= 2099) {
    return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  }
  return 23;
}

function buildJapanHolidays(year: number): GlobalHoliday[] {
  const holidays: GlobalHoliday[] = [];
  const publicMap = new Map<string, LocalizedHolidayName>();

  const addPublic = (date: string, name: LocalizedHolidayName) => {
    publicMap.set(date, name);
    holidays.push({
      id: `ja-pub-${date}`,
      date,
      country: 'ja',
      kind: 'public',
      name,
    });
  };

  addPublic(formatYmd(year, 1, 1), {
    en: "New Year's Day (Ganjitsu)",
    my: 'နှစ်သစ်ကူးနေ့ (ဂျပန်)',
    ja: '元日',
  });

  const comingOfAgeDay =
    year >= 2000 ? getNthWeekdayOfMonth(year, 1, 1, 2) : 15;
  addPublic(formatYmd(year, 1, comingOfAgeDay), {
    en: 'Coming of Age Day',
    my: 'အရွယ်ရောက်သူများနေ့ (ဂျပန်)',
    ja: '成人の日',
  });

  addPublic(formatYmd(year, 2, 11), {
    en: 'National Foundation Day',
    my: 'နိုင်ငံတော်တည်ထောင်ခြင်းနေ့ (ဂျပန်)',
    ja: '建国記念の日',
  });

  if (year >= 2020) {
    addPublic(formatYmd(year, 2, 23), {
      en: "Emperor's Birthday",
      my: 'ဧကရာဇ်မွေးနေ့ (ဂျပန်)',
      ja: '天皇誕生日',
    });
  }

  addPublic(formatYmd(year, 3, getJapanVernalEquinoxDay(year)), {
    en: 'Vernal Equinox Day',
    my: 'နွေဦးနေ့ညတူညီနေ့ (ဂျပန်)',
    ja: '春分の日',
  });

  addPublic(formatYmd(year, 4, 29), {
    en: 'Showa Day',
    my: 'ရှိုးဝါနေ့ (Golden Week)',
    ja: '昭和の日',
  });

  addPublic(formatYmd(year, 5, 3), {
    en: 'Constitution Memorial Day',
    my: 'ဖွဲ့စည်းပုံအခြေခံဥပဒေနေ့ (ဂျပန်)',
    ja: '憲法記念日',
  });

  addPublic(formatYmd(year, 5, 4), {
    en: 'Greenery Day',
    my: 'စိမ်းလန်းစိုပြေရေးနေ့ (ဂျပန်)',
    ja: 'みどりの日',
  });

  addPublic(formatYmd(year, 5, 5), {
    en: "Children's Day",
    my: 'ကလေးများနေ့ (ဂျပန်)',
    ja: 'こどもの日',
  });

  // Marine Day, Mountain Day, Sports Day (account for 2020/2021 Olympic overrides)
  const marineDate =
    year === 2020
      ? formatYmd(2020, 7, 23)
      : year === 2021
        ? formatYmd(2021, 7, 22)
        : formatYmd(year, 7, getNthWeekdayOfMonth(year, 7, 1, 3));
  addPublic(marineDate, {
    en: 'Marine Day',
    my: 'ပင်လယ်သမုဒ္ဒရာနေ့ (ဂျပန်)',
    ja: '海の日',
  });

  if (year >= 2016) {
    const mountainDate =
      year === 2020
        ? formatYmd(2020, 8, 10)
        : year === 2021
          ? formatYmd(2021, 8, 8)
          : formatYmd(year, 8, 11);
    addPublic(mountainDate, {
      en: 'Mountain Day',
      my: 'တောင်တန်းနေ့ (ဂျပန်)',
      ja: '山の日',
    });
  }

  addPublic(formatYmd(year, 9, getNthWeekdayOfMonth(year, 9, 1, 3)), {
    en: 'Respect for the Aged Day',
    my: 'သက်ကြီးရွယ်အိုများနေ့ (ဂျပန်)',
    ja: '敬老の日',
  });

  addPublic(formatYmd(year, 9, getJapanAutumnalEquinoxDay(year)), {
    en: 'Autumnal Equinox Day',
    my: 'ဆောင်းဦးနေ့ညတူညီနေ့ (ဂျပန်)',
    ja: '秋分の日',
  });

  const sportsDate =
    year === 2020
      ? formatYmd(2020, 7, 24)
      : year === 2021
        ? formatYmd(2021, 7, 23)
        : formatYmd(year, 10, getNthWeekdayOfMonth(year, 10, 1, 2));
  addPublic(sportsDate, {
    en: 'Sports Day',
    my: 'အားကစားနေ့ (ဂျပန်)',
    ja: 'スポーツの日',
  });

  addPublic(formatYmd(year, 11, 3), {
    en: 'Culture Day',
    my: 'ယဉ်ကျေးမှုနေ့ (ဂျပန်)',
    ja: '文化の日',
  });

  addPublic(formatYmd(year, 11, 23), {
    en: 'Labor Thanksgiving Day',
    my: 'အလုပ်သမားကျေးဇူးတင်နေ့ (ဂျပန်)',
    ja: '勤労感謝の日',
  });

  // Rule 1: Substitute Holiday (振替休日) if a national holiday falls on Sunday
  const basePublicDates = Array.from(publicMap.keys()).sort();
  for (const dateStr of basePublicDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (getDayOfWeek(y, m, d) === 0) {
      let candidate = addDaysYmd(dateStr, 1);
      while (publicMap.has(candidate)) {
        candidate = addDaysYmd(candidate, 1);
      }
      addPublic(candidate, {
        en: 'Substitute Holiday (Furikae Kyujitsu)',
        my: 'အစားထိုးအများပြည်သူပိတ်ရက် (ဂျပန်)',
        ja: '振替休日',
      });
    }
  }

  // Rule 2: Citizens' Holiday (国民の休日) if a weekday is sandwiched between two national holidays
  const allDatesSorted = Array.from(publicMap.keys()).sort();
  for (const dateStr of allDatesSorted) {
    const next1 = addDaysYmd(dateStr, 1);
    const next2 = addDaysYmd(dateStr, 2);
    if (!publicMap.has(next1) && publicMap.has(next2)) {
      const [ny, nm, nd] = next1.split('-').map(Number);
      if (getDayOfWeek(ny, nm, nd) !== 0) {
        addPublic(next1, {
          en: "Citizens' Holiday (Kokumin no Kyujitsu)",
          my: 'ပြည်သူ့ကြားရက်ပိတ်ရက် (ဂျပန်)',
          ja: '国民の休日',
        });
      }
    }
  }

  // Notable Japanese cultural observances (not official national holidays)
  const observances: Array<{ month: number; day: number; name: LocalizedHolidayName }> = [
    {
      month: 2,
      day: year === 2025 || year === 2029 ? 2 : 3,
      name: {
        en: 'Setsubun (Bean-Throwing Day)',
        my: 'ဆဲဆုဘွန် (နွေဦးကြိုပွဲတော်)',
        ja: '節分',
      },
    },
    {
      month: 3,
      day: 3,
      name: {
        en: "Hinamatsuri (Girls' Day)",
        my: 'ဟိနမာဆုရိ (မိန်းကလေးများနေ့)',
        ja: 'ひな祭り',
      },
    },
    {
      month: 7,
      day: 7,
      name: {
        en: 'Tanabata (Star Festival)',
        my: 'တာနာဘာတာ (ကြယ်ပွဲတော်)',
        ja: '七夕',
      },
    },
    {
      month: 8,
      day: 13,
      name: {
        en: 'Obon Festival Begins',
        my: 'အိုဘွန်ပွဲတော် စတင်ရက် (ဂျပန်)',
        ja: 'お盆（迎え盆）',
      },
    },
    {
      month: 11,
      day: 15,
      name: {
        en: 'Shichi-Go-San',
        my: 'ရှိချိ-ဂို-ဆန် (ကလေးများပွဲ)',
        ja: '七五三',
      },
    },
    {
      month: 12,
      day: 31,
      name: {
        en: "Omisoka (New Year's Eve)",
        my: 'အိုမိဆိုက (နှစ်ကုန်ည - ဂျပန်)',
        ja: '大晦日',
      },
    },
  ];

  for (const obs of observances) {
    const date = formatYmd(year, obs.month, obs.day);
    holidays.push({
      id: `ja-obs-${date}-${obs.month}-${obs.day}`,
      date,
      country: 'ja',
      kind: 'observance',
      name: obs.name,
    });
  }

  return holidays;
}

// --- ENGLISH / US FEDERAL HOLIDAYS & GLOBAL OBSERVANCES ---

function buildEnglishUsHolidays(year: number): GlobalHoliday[] {
  const holidays: GlobalHoliday[] = [];

  const addFixedWithObserved = (
    month: number,
    day: number,
    name: LocalizedHolidayName
  ) => {
    const exactDate = formatYmd(year, month, day);
    holidays.push({
      id: `en-pub-${exactDate}`,
      date: exactDate,
      country: 'en',
      kind: 'public',
      name,
    });

    const dow = getDayOfWeek(year, month, day);
    if (dow === 6) {
      const obsDate = addDaysYmd(exactDate, -1);
      holidays.push({
        id: `en-pub-obs-${obsDate}`,
        date: obsDate,
        country: 'en',
        kind: 'public',
        name: {
          en: `${name.en} (Observed)`,
          my: `${name.my} (အစားထိုးပိတ်ရက်)`,
          ja: `${name.ja} (振替休日)`,
        },
      });
    } else if (dow === 0) {
      const obsDate = addDaysYmd(exactDate, 1);
      holidays.push({
        id: `en-pub-obs-${obsDate}`,
        date: obsDate,
        country: 'en',
        kind: 'public',
        name: {
          en: `${name.en} (Observed)`,
          my: `${name.my} (အစားထိုးပိတ်ရက်)`,
          ja: `${name.ja} (振替休日)`,
        },
      });
    }
  };

  const addFloatingPublic = (date: string, name: LocalizedHolidayName) => {
    holidays.push({
      id: `en-pub-${date}`,
      date,
      country: 'en',
      kind: 'public',
      name,
    });
  };

  addFixedWithObserved(1, 1, {
    en: "New Year's Day",
    my: 'နှစ်သစ်ကူးနေ့ (US)',
    ja: '元日 (米国)',
  });

  addFloatingPublic(formatYmd(year, 1, getNthWeekdayOfMonth(year, 1, 1, 3)), {
    en: 'Martin Luther King Jr. Day',
    my: 'မာတင်လူသာကင်း နေ့ (US)',
    ja: 'キング牧師記念日',
  });

  addFloatingPublic(formatYmd(year, 2, getNthWeekdayOfMonth(year, 2, 1, 3)), {
    en: "Presidents' Day",
    my: 'သမ္မတများနေ့ (US)',
    ja: 'プレジデンツ・デー',
  });

  addFloatingPublic(formatYmd(year, 5, getLastWeekdayOfMonth(year, 5, 1)), {
    en: 'Memorial Day',
    my: 'စစ်သည်တော်များ အောက်မေ့ဖွယ်နေ့ (US)',
    ja: 'メモリアル・デー (戦没将兵追悼記念日)',
  });

  if (year >= 2021) {
    addFixedWithObserved(6, 19, {
      en: 'Juneteenth Independence Day',
      my: 'Juneteenth လွတ်မြောက်ရေးနေ့ (US)',
      ja: 'ジューンティーンス (奴隷解放記念日)',
    });
  }

  addFixedWithObserved(7, 4, {
    en: 'Independence Day (US)',
    my: 'အမေရိကန် လွတ်လပ်ရေးနေ့',
    ja: 'アメリカ独立記念日',
  });

  addFloatingPublic(formatYmd(year, 9, getNthWeekdayOfMonth(year, 9, 1, 1)), {
    en: 'Labor Day (US)',
    my: 'အလုပ်သမားနေ့ (US)',
    ja: 'レイバー・デー (米国労働者の日)',
  });

  addFloatingPublic(formatYmd(year, 10, getNthWeekdayOfMonth(year, 10, 1, 2)), {
    en: "Columbus / Indigenous Peoples' Day",
    my: 'ကိုလံဘတ်စ် / ဌာနေတိုင်းရင်းသားများနေ့ (US)',
    ja: 'コロンブス・デー / 先住民の日',
  });

  addFixedWithObserved(11, 11, {
    en: 'Veterans Day',
    my: 'စစ်မှုထမ်းဟောင်းများနေ့ (US)',
    ja: 'ベテランズ・デー (退役軍人の日)',
  });

  addFloatingPublic(formatYmd(year, 11, getNthWeekdayOfMonth(year, 11, 4, 4)), {
    en: 'Thanksgiving Day',
    my: 'ကျေးဇူးတော်ချီးမွမ်းခြင်းနေ့ (Thanksgiving)',
    ja: '感謝祭 (サンクスギビング)',
  });

  addFixedWithObserved(12, 25, {
    en: 'Christmas Day',
    my: 'ခရစ္စမတ်နေ့',
    ja: 'クリスマス',
  });

  // Popular International / English-speaking Cultural Observances
  const observances: Array<{ date: string; name: LocalizedHolidayName }> = [
    {
      date: formatYmd(year, 2, 14),
      name: {
        en: "Valentine's Day",
        my: 'ချစ်သူများနေ့ (Valentine’s Day)',
        ja: 'バレンタインデー',
      },
    },
    {
      date: formatYmd(year, 3, 8),
      name: {
        en: "International Women's Day",
        my: 'အပြည်ပြည်ဆိုင်ရာ အမျိုးသမီးများနေ့',
        ja: '国際女性デー',
      },
    },
    {
      date: formatYmd(year, 3, 17),
      name: {
        en: "St. Patrick's Day",
        my: 'စိန့်ပက်ထရစ်နေ့',
        ja: '聖パトリックの祝日',
      },
    },
    {
      date: formatYmd(year, 4, 22),
      name: {
        en: 'Earth Day',
        my: 'ကမ္ဘာမြေနေ့ (Earth Day)',
        ja: 'アースデイ (地球の日)',
      },
    },
    {
      date: formatYmd(year, 5, getNthWeekdayOfMonth(year, 5, 0, 2)),
      name: {
        en: "Mother's Day",
        my: 'အမေများနေ့ (Mother’s Day)',
        ja: '母の日',
      },
    },
    {
      date: formatYmd(year, 6, getNthWeekdayOfMonth(year, 6, 0, 3)),
      name: {
        en: "Father's Day",
        my: 'အဖေများနေ့ (Father’s Day)',
        ja: '父の日',
      },
    },
    {
      date: formatYmd(year, 10, 31),
      name: {
        en: 'Halloween',
        my: 'ဟယ်လိုဝင်းနေ့ (Halloween)',
        ja: 'ハロウィン',
      },
    },
    {
      date: formatYmd(year, 12, 24),
      name: {
        en: 'Christmas Eve',
        my: 'ခရစ္စမတ်အကြိုနေ့',
        ja: 'クリスマスイブ',
      },
    },
    {
      date: formatYmd(year, 12, 31),
      name: {
        en: "New Year's Eve",
        my: 'နှစ်သစ်ကူးအကြိုည',
        ja: '大晦日 (New Year’s Eve)',
      },
    },
  ];

  for (const obs of observances) {
    holidays.push({
      id: `en-obs-${obs.date}`,
      date: obs.date,
      country: 'en',
      kind: 'observance',
      name: obs.name,
    });
  }

  return holidays;
}

// --- MYANMAR PUBLIC HOLIDAYS & LUNISOLAR FESTIVALS ---

const MYANMAR_LUNAR_GAZETTED: Record<
  number,
  Array<{ date: string; name: LocalizedHolidayName }>
> = {
  2024: [
    {
      date: '2024-01-11',
      name: {
        en: 'Kayin New Year',
        my: 'ကရင်နှစ်သစ်ကူးနေ့',
        ja: 'カイン新年',
      },
    },
    {
      date: '2024-03-24',
      name: {
        en: 'Full Moon Day of Tabaung',
        my: 'တပေါင်းလပြည့်နေ့',
        ja: 'タバウン満月祭',
      },
    },
    {
      date: '2024-05-22',
      name: {
        en: 'Full Moon Day of Kasone',
        my: 'ကဆုန်လပြည့်နေ့ (ဗုဒ္ဓနေ့)',
        ja: 'カソン満月祭 (仏陀の日)',
      },
    },
    {
      date: '2024-06-17',
      name: {
        en: 'Eid al-Adha',
        my: 'အီဒွလ်အဿွဟာနေ့',
        ja: 'イード・アル＝アドハー',
      },
    },
    {
      date: '2024-07-20',
      name: {
        en: 'Full Moon Day of Waso',
        my: 'ဝါဆိုလပြည့်နေ့ (ဓမ္မစကြာနေ့)',
        ja: 'ワソー満月祭 (雨安居入り)',
      },
    },
    {
      date: '2024-10-16',
      name: {
        en: 'Thadingyut Holiday (Eve)',
        my: 'သီတင်းကျွတ်အဖိတ်နေ့',
        ja: 'タディンギュ前日祝日',
      },
    },
    {
      date: '2024-10-17',
      name: {
        en: 'Full Moon Day of Thadingyut',
        my: 'သီတင်းကျွတ်လပြည့်နေ့ (အဘိဓမ္မာနေ့)',
        ja: 'タディンギュ満月祭 (光の祭り)',
      },
    },
    {
      date: '2024-10-18',
      name: {
        en: 'Thadingyut Holiday',
        my: 'သီတင်းကျွတ်လပြည့်ကျော် ၁ ရက်',
        ja: 'タディンギュ祝日',
      },
    },
    {
      date: '2024-10-31',
      name: {
        en: 'Deepavali',
        my: 'ဒီပါဝလီနေ့',
        ja: 'ディーパバリ',
      },
    },
    {
      date: '2024-11-14',
      name: {
        en: 'Tazaungmone Eve',
        my: 'တန်ဆောင်မုန်းအဖိတ်နေ့',
        ja: 'タザウンモン前日祝日',
      },
    },
    {
      date: '2024-11-15',
      name: {
        en: 'Full Moon Day of Tazaungmone',
        my: 'တန်ဆောင်မုန်းလပြည့်နေ့ (သာမညဖလနေ့)',
        ja: 'タザウンモン満月祭',
      },
    },
    {
      date: '2024-11-25',
      name: {
        en: 'Myanmar National Day',
        my: 'အမျိုးသားနေ့',
        ja: 'ミャンマー国民の日',
      },
    },
    {
      date: '2024-12-30',
      name: {
        en: 'Kayin New Year',
        my: 'ကရင်နှစ်သစ်ကူးနေ့',
        ja: 'カイン新年',
      },
    },
  ],
  2025: [
    {
      date: '2025-01-29',
      name: {
        en: 'Chinese New Year (Myanmar)',
        my: 'တရုတ်နှစ်သစ်ကူးနေ့',
        ja: '春節 (ミャンマー公休日)',
      },
    },
    {
      date: '2025-03-13',
      name: {
        en: 'Full Moon Day of Tabaung',
        my: 'တပေါင်းလပြည့်နေ့',
        ja: 'タバウン満月祭',
      },
    },
    {
      date: '2025-05-11',
      name: {
        en: 'Full Moon Day of Kasone',
        my: 'ကဆုန်လပြည့်နေ့ (ဗုဒ္ဓနေ့)',
        ja: 'カソン満月祭 (仏陀の日)',
      },
    },
    {
      date: '2025-06-07',
      name: {
        en: 'Eid al-Adha',
        my: 'အီဒွလ်အဿွဟာနေ့',
        ja: 'イード・アル＝アドハー',
      },
    },
    {
      date: '2025-07-09',
      name: {
        en: 'Full Moon Day of Waso',
        my: 'ဝါဆိုလပြည့်နေ့ (ဓမ္မစကြာနေ့)',
        ja: 'ワソー満月祭 (雨安居入り)',
      },
    },
    {
      date: '2025-10-05',
      name: {
        en: 'Thadingyut Holiday (Eve)',
        my: 'သီတင်းကျွတ်အဖိတ်နေ့',
        ja: 'タディンギュ前日祝日',
      },
    },
    {
      date: '2025-10-06',
      name: {
        en: 'Full Moon Day of Thadingyut',
        my: 'သီတင်းကျွတ်လပြည့်နေ့ (အဘိဓမ္မာနေ့)',
        ja: 'タディンギュ満月祭 (光の祭り)',
      },
    },
    {
      date: '2025-10-07',
      name: {
        en: 'Thadingyut Holiday',
        my: 'သီတင်းကျွတ်လပြည့်ကျော် ၁ ရက်',
        ja: 'タディンギュ祝日',
      },
    },
    {
      date: '2025-10-20',
      name: {
        en: 'Deepavali',
        my: 'ဒီပါဝလီနေ့',
        ja: 'ディーパバリ',
      },
    },
    {
      date: '2025-11-03',
      name: {
        en: 'Tazaungmone Eve',
        my: 'တန်ဆောင်မုန်းအဖိတ်နေ့',
        ja: 'タザウンモン前日祝日',
      },
    },
    {
      date: '2025-11-04',
      name: {
        en: 'Full Moon Day of Tazaungmone',
        my: 'တန်ဆောင်မုန်းလပြည့်နေ့ (သာမညဖလနေ့)',
        ja: 'タザウンモン満月祭',
      },
    },
    {
      date: '2025-11-14',
      name: {
        en: 'Myanmar National Day',
        my: 'အမျိုးသားနေ့',
        ja: 'ミャンマー国民の日',
      },
    },
    {
      date: '2025-12-19',
      name: {
        en: 'Kayin New Year',
        my: 'ကရင်နှစ်သစ်ကူးနေ့',
        ja: 'カイン新年',
      },
    },
  ],
  2026: [
    {
      date: '2026-02-16',
      name: {
        en: 'Chinese New Year Eve (Myanmar)',
        my: 'တရုတ်နှစ်သစ်ကူးအကြိုနေ့',
        ja: '春節イブ (ミャンマー公休日)',
      },
    },
    {
      date: '2026-02-17',
      name: {
        en: 'Chinese New Year (Myanmar)',
        my: 'တရုတ်နှစ်သစ်ကူးနေ့',
        ja: '春節 (ミャンマー公休日)',
      },
    },
    {
      date: '2026-03-02',
      name: {
        en: 'Full Moon Day of Tabaung',
        my: 'တပေါင်းလပြည့်နေ့',
        ja: 'タバウン満月祭',
      },
    },
    {
      date: '2026-04-30',
      name: {
        en: 'Full Moon Day of Kasone',
        my: 'ကဆုန်လပြည့်နေ့ (ဗုဒ္ဓနေ့)',
        ja: 'カソン満月祭 (仏陀の日)',
      },
    },
    {
      date: '2026-05-28',
      name: {
        en: 'Eid al-Adha',
        my: 'အီဒွလ်အဿွဟာနေ့',
        ja: 'イード・アル＝アドハー',
      },
    },
    {
      date: '2026-07-29',
      name: {
        en: 'Full Moon Day of Waso',
        my: 'ဝါဆိုလပြည့်နေ့ (ဓမ္မစကြာနေ့)',
        ja: 'ワソー満月祭 (雨安居入り)',
      },
    },
    {
      date: '2026-10-25',
      name: {
        en: 'Thadingyut Holiday (Eve)',
        my: 'သီတင်းကျွတ်အဖိတ်နေ့',
        ja: 'タディンギュ前日祝日',
      },
    },
    {
      date: '2026-10-26',
      name: {
        en: 'Full Moon Day of Thadingyut',
        my: 'သီတင်းကျွတ်လပြည့်နေ့ (အဘိဓမ္မာနေ့)',
        ja: 'タディンギュ満月祭 (光の祭り)',
      },
    },
    {
      date: '2026-10-27',
      name: {
        en: 'Thadingyut Holiday',
        my: 'သီတင်းကျွတ်လပြည့်ကျော် ၁ ရက်',
        ja: 'タディンギュ祝日',
      },
    },
    {
      date: '2026-11-08',
      name: {
        en: 'Deepavali',
        my: 'ဒီပါဝလီနေ့',
        ja: 'ディーパバリ',
      },
    },
    {
      date: '2026-11-23',
      name: {
        en: 'Tazaungmone Eve',
        my: 'တန်ဆောင်မုန်းအဖိတ်နေ့',
        ja: 'タザウンモン前日祝日',
      },
    },
    {
      date: '2026-11-24',
      name: {
        en: 'Full Moon Day of Tazaungmone',
        my: 'တန်ဆောင်မုန်းလပြည့်နေ့ (သာမညဖလနေ့)',
        ja: 'タザウンモン満月祭',
      },
    },
    {
      date: '2026-12-04',
      name: {
        en: 'Myanmar National Day',
        my: 'အမျိုးသားနေ့',
        ja: 'ミャンマー国民の日',
      },
    },
  ],
  2027: [
    {
      date: '2027-01-08',
      name: {
        en: 'Kayin New Year',
        my: 'ကရင်နှစ်သစ်ကူးနေ့',
        ja: 'カイン新年',
      },
    },
    {
      date: '2027-02-07',
      name: {
        en: 'Chinese New Year (Myanmar)',
        my: 'တရုတ်နှစ်သစ်ကူးနေ့',
        ja: '春節 (ミャンマー公休日)',
      },
    },
    {
      date: '2027-03-22',
      name: {
        en: 'Full Moon Day of Tabaung',
        my: 'တပေါင်းလပြည့်နေ့',
        ja: 'タバウン満月祭',
      },
    },
    {
      date: '2027-05-17',
      name: {
        en: 'Eid al-Adha',
        my: 'အီဒွလ်အဿွဟာနေ့',
        ja: 'イード・アル＝アドハー',
      },
    },
    {
      date: '2027-05-20',
      name: {
        en: 'Full Moon Day of Kasone',
        my: 'ကဆုန်လပြည့်နေ့ (ဗုဒ္ဓနေ့)',
        ja: 'カソン満月祭 (仏陀の日)',
      },
    },
    {
      date: '2027-07-18',
      name: {
        en: 'Full Moon Day of Waso',
        my: 'ဝါဆိုလပြည့်နေ့ (ဓမ္မစကြာနေ့)',
        ja: 'ワソー満月祭 (雨安居入り)',
      },
    },
    {
      date: '2027-10-14',
      name: {
        en: 'Thadingyut Holiday (Eve)',
        my: 'သီတင်းကျွတ်အဖိတ်နေ့',
        ja: 'タディンギュ前日祝日',
      },
    },
    {
      date: '2027-10-15',
      name: {
        en: 'Full Moon Day of Thadingyut',
        my: 'သီတင်းကျွတ်လပြည့်နေ့ (အဘိဓမ္မာနေ့)',
        ja: 'タディンギュ満月祭 (光の祭り)',
      },
    },
    {
      date: '2027-10-16',
      name: {
        en: 'Thadingyut Holiday',
        my: 'သီတင်းကျွတ်လပြည့်ကျော် ၁ ရက်',
        ja: 'タディンギュ祝日',
      },
    },
    {
      date: '2027-10-29',
      name: {
        en: 'Deepavali',
        my: 'ဒီပါဝလီနေ့',
        ja: 'ディーパバリ',
      },
    },
    {
      date: '2027-11-12',
      name: {
        en: 'Tazaungmone Eve',
        my: 'တန်ဆောင်မုန်းအဖိတ်နေ့',
        ja: 'タザウンモン前日祝日',
      },
    },
    {
      date: '2027-11-13',
      name: {
        en: 'Full Moon Day of Tazaungmone',
        my: 'တန်ဆောင်မုန်းလပြည့်နေ့ (သာမညဖလနေ့)',
        ja: 'タザウンモン満月祭',
      },
    },
    {
      date: '2027-11-23',
      name: {
        en: 'Myanmar National Day',
        my: 'အမျိုးသားနေ့',
        ja: 'ミャンマー国民の日',
      },
    },
    {
      date: '2027-12-28',
      name: {
        en: 'Kayin New Year',
        my: 'ကရင်နှစ်သစ်ကူးနေ့',
        ja: 'カイン新年',
      },
    },
  ],
  2028: [
    {
      date: '2028-01-26',
      name: {
        en: 'Chinese New Year (Myanmar)',
        my: 'တရုတ်နှစ်သစ်ကူးနေ့',
        ja: '春節 (ミャンマー公休日)',
      },
    },
    {
      date: '2028-03-10',
      name: {
        en: 'Full Moon Day of Tabaung',
        my: 'တပေါင်းလပြည့်နေ့',
        ja: 'タバウン満月祭',
      },
    },
    {
      date: '2028-05-20',
      name: {
        en: 'Full Moon Day of Kasone',
        my: 'ကဆုန်လပြည့်နေ့ (ဗုဒ္ဓနေ့)',
        ja: 'カソン満月祭 (仏陀の日)',
      },
    },
    {
      date: '2028-07-05',
      name: {
        en: 'Full Moon Day of Waso',
        my: 'ဝါဆိုလပြည့်နေ့ (ဓမ္မစကြာနေ့)',
        ja: 'ワソー満月祭 (雨安居入り)',
      },
    },
    {
      date: '2028-10-03',
      name: {
        en: 'Full Moon Day of Thadingyut',
        my: 'သီတင်းကျွတ်လပြည့်နေ့ (အဘိဓမ္မာနေ့)',
        ja: 'タディンギュ満月祭 (光の祭り)',
      },
    },
    {
      date: '2028-10-04',
      name: {
        en: 'Thadingyut Holiday',
        my: 'သီတင်းကျွတ်လပြည့်ကျော် ၁ ရက်',
        ja: 'タディンギュ祝日',
      },
    },
    {
      date: '2028-10-05',
      name: {
        en: 'Thadingyut Holiday',
        my: 'သီတင်းကျွတ်လပြည့်ကျော် ၂ ရက်',
        ja: 'タディンギュ祝日',
      },
    },
    {
      date: '2028-11-01',
      name: {
        en: 'Full Moon Day of Tazaungmone',
        my: 'တန်ဆောင်မုန်းလပြည့်နေ့ (သာမညဖလနေ့)',
        ja: 'タザウンモン満月祭',
      },
    },
    {
      date: '2028-11-14',
      name: {
        en: 'Myanmar National Day',
        my: 'အမျိုးသားနေ့',
        ja: 'ミャンマー国民の日',
      },
    },
  ],
};

function buildMyanmarHolidays(year: number): GlobalHoliday[] {
  const holidays: GlobalHoliday[] = [];

  const fixedPublic: Array<{ month: number; day: number; name: LocalizedHolidayName }> = [
    {
      month: 1,
      day: 1,
      name: {
        en: "New Year's Day (Myanmar)",
        my: 'နိုင်ငံတကာ နှစ်သစ်ကူးနေ့',
        ja: '元日 (ミャンマー)',
      },
    },
    {
      month: 1,
      day: 4,
      name: {
        en: 'Independence Day (Myanmar)',
        my: 'လွတ်လပ်ရေးနေ့',
        ja: 'ミャンマー独立記念日',
      },
    },
    {
      month: 2,
      day: 12,
      name: {
        en: 'Union Day',
        my: 'ပြည်ထောင်စုနေ့',
        ja: '連邦記念日 (ミャンマー)',
      },
    },
    {
      month: 3,
      day: 2,
      name: {
        en: "Peasants' Day",
        my: 'တောင်သူလယ်သမားနေ့',
        ja: '農民の日 (ミャンマー)',
      },
    },
    {
      month: 3,
      day: 27,
      name: {
        en: 'Armed Forces Day',
        my: 'တပ်မတော်နေ့ (တော်လှန်ရေးနေ့)',
        ja: '国軍記念日 (ミャンマー)',
      },
    },
    {
      month: 4,
      day: 13,
      name: {
        en: 'Thingyan Eve (Akyo Day)',
        my: 'မဟာသင်္ကြန် အကြိုနေ့',
        ja: 'ティンジャン前日 (水かけ祭り)',
      },
    },
    {
      month: 4,
      day: 14,
      name: {
        en: 'Thingyan Akya Day',
        my: 'မဟာသင်္ကြန် အကျနေ့',
        ja: 'ティンジャン初日 (水かけ祭り)',
      },
    },
    {
      month: 4,
      day: 15,
      name: {
        en: 'Thingyan Akyat Day',
        my: 'မဟာသင်္ကြန် အကြတ်နေ့',
        ja: 'ティンジャン中日 (水かけ祭り)',
      },
    },
    {
      month: 4,
      day: 16,
      name: {
        en: 'Thingyan Atat Day',
        my: 'မဟာသင်္ကြန် အတက်နေ့',
        ja: 'ティンジャン最終日 (水かけ祭り)',
      },
    },
    {
      month: 4,
      day: 17,
      name: {
        en: "Myanmar New Year's Day",
        my: 'မြန်မာနှစ်ဆန်းတစ်ရက်နေ့',
        ja: 'ミャンマー新年元日',
      },
    },
    {
      month: 5,
      day: 1,
      name: {
        en: 'Labour Day (May Day)',
        my: 'ကမ္ဘာ့အလုပ်သမားနေ့ (မေဒေး)',
        ja: 'メーデー (労働者の日)',
      },
    },
    {
      month: 7,
      day: 19,
      name: {
        en: "Martyrs' Day",
        my: 'အာဇာနည်နေ့',
        ja: '殉難者の日 (アウンサン将軍追悼)',
      },
    },
    {
      month: 12,
      day: 25,
      name: {
        en: 'Christmas Day (Myanmar)',
        my: 'ခရစ္စမတ်နေ့',
        ja: 'クリスマス (ミャンマー公休日)',
      },
    },
    {
      month: 12,
      day: 31,
      name: {
        en: "New Year's Eve (Myanmar)",
        my: 'နှစ်သစ်ကူးအကြိုနေ့',
        ja: '大晦日 (ミャンマー公休日)',
      },
    },
  ];

  for (const item of fixedPublic) {
    const date = formatYmd(year, item.month, item.day);
    holidays.push({
      id: `my-pub-${date}-${item.month}-${item.day}`,
      date,
      country: 'my',
      kind: 'public',
      name: item.name,
    });
  }

  const lunarList = MYANMAR_LUNAR_GAZETTED[year] ?? [];
  for (let i = 0; i < lunarList.length; i++) {
    const item = lunarList[i];
    holidays.push({
      id: `my-lunar-${item.date}-${i}`,
      date: item.date,
      country: 'my',
      kind: 'public',
      name: item.name,
    });
  }

  // Notable Myanmar cultural observance
  const bogyokeBirthday = formatYmd(year, 2, 13);
  holidays.push({
    id: `my-obs-${bogyokeBirthday}`,
    date: bogyokeBirthday,
    country: 'my',
    kind: 'observance',
    name: {
      en: "Gen. Aung San's Birthday / Children's Day",
      my: 'ဗိုလ်ချုပ်အောင်ဆန်းမွေးနေ့ (ကလေးများနေ့)',
      ja: 'アウンサン将軍生誕記念日・子どもの日',
    },
  });

  return holidays;
}

const yearCache = new Map<string, GlobalHoliday[]>();

export function getHolidaysForYear(
  year: number,
  countries: HolidayCountry[]
): GlobalHoliday[] {
  const active = resolveHolidayCalendars(countries);
  if (active.length === 0) return [];

  const result: GlobalHoliday[] = [];
  for (const country of active) {
    const cacheKey = `${year}:${country}`;
    let cached = yearCache.get(cacheKey);
    if (!cached) {
      if (country === 'ja') {
        cached = buildJapanHolidays(year);
      } else if (country === 'en') {
        cached = buildEnglishUsHolidays(year);
      } else {
        cached = buildMyanmarHolidays(year);
      }
      yearCache.set(cacheKey, cached);
    }
    result.push(...cached);
  }
  return result;
}

const COUNTRY_SORT_ORDER: Record<HolidayCountry, number> = {
  my: 0,
  ja: 1,
  en: 2,
};

export function getHolidaysInRange(
  startDate: string,
  endDate: string,
  countries: HolidayCountry[]
): Map<string, GlobalHoliday[]> {
  const map = new Map<string, GlobalHoliday[]>();
  const active = resolveHolidayCalendars(countries);
  if (active.length === 0) return map;

  const startYear = Number(startDate.slice(0, 4));
  const endYear = Number(endDate.slice(0, 4));

  for (let year = startYear; year <= endYear; year++) {
    const list = getHolidaysForYear(year, active);
    for (const holiday of list) {
      if (holiday.date >= startDate && holiday.date <= endDate) {
        const bucket = map.get(holiday.date) ?? [];
        bucket.push(holiday);
        map.set(holiday.date, bucket);
      }
    }
  }

  for (const [dateStr, list] of map.entries()) {
    list.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'public' ? -1 : 1;
      return COUNTRY_SORT_ORDER[a.country] - COUNTRY_SORT_ORDER[b.country];
    });
    map.set(dateStr, list);
  }

  return map;
}

export function getHolidaysForDate(
  dateStr: string,
  countries: HolidayCountry[]
): GlobalHoliday[] {
  return getHolidaysInRange(dateStr, dateStr, countries).get(dateStr) ?? [];
}
