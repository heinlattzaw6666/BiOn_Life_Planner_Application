import {
  EVENT_CATEGORY_COLORS,
  getAddDaysDateString,
  getTodayDateString,
} from '@/src/lib/utils';
import type {
  AppLanguage,
  AppSettings,
  Budget,
  CalendarEvent,
  CurrencyCode,
  CustomReminder,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  Project,
  RecurringTransaction,
  SavingEntry,
  SavingsGoal,
  StudySession,
  Subject,
  TaskItem,
  Transaction,
} from '@/src/types/models';

export const DEMO_ID_PREFIX = 'demo-';

export interface DemoDataset {
  events: CalendarEvent[];
  tasks: TaskItem[];
  subjects: Subject[];
  studySessions: StudySession[];
  habits: Habit[];
  habitLogs: HabitLog[];
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingEntries: SavingEntry[];
  journalEntries: JournalEntry[];
  goals: Goal[];
  projects: Project[];
  reminders: CustomReminder[];
}

interface CurrencyScale {
  salary: number;
  partTime: number;
  rent: number;
  food: number;
  cafe: number;
  skincare: number;
  commute: number;
  book: number;
  phone: number;
  foodBudget: number;
  rentBudget: number;
  shoppingBudget: number;
}

function getCurrencyPreset(currency: CurrencyCode): CurrencyScale {
  switch (currency) {
    case 'MMK':
      return {
        salary: 580000,
        partTime: 160000,
        rent: 230000,
        food: 11000,
        cafe: 4500,
        skincare: 28000,
        commute: 16000,
        book: 15000,
        phone: 14000,
        foodBudget: 150000,
        rentBudget: 240000,
        shoppingBudget: 85000,
      };
    case 'KRW':
      return {
        salary: 1250000,
        partTime: 420000,
        rent: 490000,
        food: 22000,
        cafe: 6500,
        skincare: 38000,
        commute: 55000,
        book: 24000,
        phone: 36000,
        foodBudget: 320000,
        rentBudget: 500000,
        shoppingBudget: 150000,
      };
    case 'THB':
      return {
        salary: 24000,
        partTime: 8200,
        rent: 8000,
        food: 380,
        cafe: 120,
        skincare: 890,
        commute: 1100,
        book: 520,
        phone: 550,
        foodBudget: 7000,
        rentBudget: 8500,
        shoppingBudget: 3500,
      };
    case 'USD':
    case 'EUR':
      return {
        salary: 1220,
        partTime: 440,
        rent: 640,
        food: 36,
        cafe: 6.5,
        skincare: 32,
        commute: 54,
        book: 25,
        phone: 34,
        foodBudget: 340,
        rentBudget: 680,
        shoppingBudget: 160,
      };
    case 'JPY':
    default:
      return {
        salary: 112000,
        partTime: 45000,
        rent: 51000,
        food: 2450,
        cafe: 680,
        skincare: 3400,
        commute: 5800,
        book: 1980,
        phone: 3600,
        foodBudget: 30000,
        rentBudget: 52000,
        shoppingBudget: 18000,
      };
  }
}

function getMonthPrefixOffset(baseYmd: string, monthsBack: number): string {
  const [y, m] = baseYmd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 - monthsBack, 1));
  return dt.toISOString().slice(0, 7);
}

function getNextMonthDay(baseYmd: string, day: number): string {
  const [y, m] = baseYmd.split('-').map(Number);
  let ny = y;
  let nm = m + 1;
  if (nm > 12) {
    ny += 1;
    nm = 1;
  }
  const maxDay = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, '0')}-${String(Math.min(day, maxDay)).padStart(2, '0')}`;
}

function pick<T>(lang: AppLanguage, dict: { en: T; my: T; ja: T }): T {
  return dict[lang] ?? dict.en;
}

export function buildDemoDataset(settings: AppSettings): DemoDataset {
  const lang = settings.language;
  const today = getTodayDateString(settings.timezone);
  const currentMonth = today.slice(0, 7);
  const prevMonth1 = getMonthPrefixOffset(today, 1);
  const prevMonth2 = getMonthPrefixOffset(today, 2);
  const prevMonth3 = getMonthPrefixOffset(today, 3);
  const nowIso = new Date().toISOString();
  const amounts = getCurrencyPreset(settings.currency);

  const tomorrow = getAddDaysDateString(today, 1);
  const inTwoDays = getAddDaysDateString(today, 2);
  const inFourDays = getAddDaysDateString(today, 4);
  const yesterday = getAddDaysDateString(today, -1);

  const events: CalendarEvent[] = [
    {
      id: `${DEMO_ID_PREFIX}event-1`,
      title: pick(lang, {
        en: 'Brand Marketing & Retail Strategy Lecture',
        my: 'Brand Marketing နှင့် စီးပွားရေးဗျူဟာ အတန်း',
        ja: 'ブランドマーケティング・小売戦略 講義',
      }),
      category: 'School',
      startDate: today,
      endDate: today,
      startTime: '10:30',
      endTime: '12:00',
      isAllDay: false,
      recurrence: 'weekly',
      reminderMinutes: 15,
      color: EVENT_CATEGORY_COLORS.School,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}event-2`,
      title: pick(lang, {
        en: 'Lifestyle & Apparel Select Shop Shift',
        my: 'အဝတ်အထည်နှင့် Lifestyle ဆိုင် အချိန်ပိုင်းအလုပ်',
        ja: 'セレクトショップ・アパレル アルバイト',
      }),
      category: 'Part-time Work',
      startDate: today,
      endDate: today,
      startTime: '16:30',
      endTime: '21:00',
      isAllDay: false,
      recurrence: 'none',
      reminderMinutes: 30,
      color: EVENT_CATEGORY_COLORS['Part-time Work'],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}event-3`,
      title: pick(lang, {
        en: 'Bookkeeping (Nissho Boki 3) Study Block',
        my: 'စီးပွားရေးစာရင်းကိုင် (Boki 3) လေ့လာချိန်',
        ja: '日商簿記3級 仕訳トレーニング',
      }),
      category: 'Study',
      startDate: tomorrow,
      endDate: tomorrow,
      startTime: '14:00',
      endTime: '16:00',
      isAllDay: false,
      recurrence: 'none',
      reminderMinutes: 15,
      color: EVENT_CATEGORY_COLORS.Study,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}event-4`,
      title: pick(lang, {
        en: 'Weekend Pop-up Market Booth Application Deadline',
        my: 'Pop-up Market ဆိုင်ခန်းလျှောက်ထားမှု နောက်ဆုံးရက်',
        ja: '週末マーケット出店応募 締切日',
      }),
      category: 'Important Deadline',
      startDate: inFourDays,
      endDate: inFourDays,
      isAllDay: true,
      recurrence: 'none',
      reminderMinutes: null,
      color: EVENT_CATEGORY_COLORS['Important Deadline'],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const tasks: TaskItem[] = [
    {
      id: `${DEMO_ID_PREFIX}task-1`,
      title: pick(lang, {
        en: 'Calculate unit cost & margin for handmade candle gift set',
        my: 'လက်လုပ်ရနံ့ဖယောင်းတိုင် Gift Set အတွက် ကုန်ကျစရိတ်နှင့် အမြတ်တွက်ချက်ရန်',
        ja: 'アロマキャンドルギフトの原価と利益率を計算する',
      }),
      description: pick(lang, {
        en: 'Compare ribbon & gift box suppliers and check shipping box sizes.',
        my: 'Packaging ဘူးနှင့် ဖဲကြိုးဈေးနှုန်းများ နှိုင်းယှဉ်ပြီး ပို့ဆောင်ခတွက်ချက်ရန်။',
        ja: 'ギフトボックスとリボンの仕入れ価格・送料を比較する。',
      }),
      status: 'today',
      priority: 'high',
      category: 'Finance',
      dueDate: today,
      dueTime: '22:00',
      pinned: true,
      pinnedAt: nowIso,
      subtasks: [
        {
          id: `${DEMO_ID_PREFIX}sub-1`,
          title: pick(lang, {
            en: 'Request wholesale packaging quote',
            my: 'Packaging ဘူး လက်ကားဈေး မေးမြန်းရန်',
            ja: '資材メーカーに見積もり依頼',
          }),
          completed: true,
        },
        {
          id: `${DEMO_ID_PREFIX}sub-2`,
          title: pick(lang, {
            en: 'Set retail price & 2-pack bundle discount',
            my: 'တစ်ခုချင်းဈေးနှင့် ၂ ခုတွဲ Promotion ဈေး သတ်မှတ်ရန်',
            ja: '単品価格と2個セット割引を決める',
          }),
          completed: false,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}task-2`,
      title: pick(lang, {
        en: 'Practice 20 Business Japanese email & keigo phrases',
        my: 'စီးပွားရေးသုံး ဂျပန် Email နှင့် Keigo စကားစု ၂၀ ခု လေ့ကျင့်ရန်',
        ja: 'ビジネス日本語メールと敬語表現20フレーズを復習',
      }),
      status: 'today',
      priority: 'medium',
      category: 'Study',
      dueDate: today,
      subtasks: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}task-3`,
      title: pick(lang, {
        en: 'Draft Instagram Reels storyboard for spring launch',
        my: 'နွေဦးကုန်ပစ္စည်းမိတ်ဆက်ရန် Instagram Reels ပုံကြမ်းဆွဲရန်',
        ja: '春の新作向けInstagramリール構成案を作る',
      }),
      status: 'upcoming',
      priority: 'urgent',
      category: 'Personal',
      dueDate: inTwoDays,
      subtasks: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}task-4`,
      title: pick(lang, {
        en: 'Pick up skincare refill parcel at convenience store',
        my: 'Konbini မှ မှာထားသော Skincare ပစ္စည်းထုပ် သွားယူရန်',
        ja: 'コンビニでスキンケア商品の荷物を受け取る',
      }),
      status: 'inbox',
      priority: 'low',
      category: 'Errands',
      subtasks: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}task-5`,
      title: pick(lang, {
        en: 'Send next month shift availability to boutique manager',
        my: 'ဆိုင်မန်နေဂျာထံ နောက်လ Shift အချိန်စာရင်း ပို့ပြီး',
        ja: 'ショップ店長に来月のシフト希望を提出',
      }),
      status: 'completed',
      previousStatus: 'today',
      priority: 'medium',
      category: 'Personal',
      dueDate: yesterday,
      completedAt: nowIso,
      subtasks: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const subjects: Subject[] = [
    {
      id: `${DEMO_ID_PREFIX}subject-1`,
      name: pick(lang, {
        en: 'Accounting & Bookkeeping (Boki 3)',
        my: 'စာရင်းကိုင်နှင့် ဘဏ္ဍာရေး (Boki 3)',
        ja: '商業簿記・会計基礎（簿記3級）',
      }),
      color: '#3b82f6',
      targetHours: 35,
      archived: false,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}subject-2`,
      name: pick(lang, {
        en: 'Business Japanese & Customer Service',
        my: 'စီးပွားရေးသုံး ဂျပန်စာနှင့် ဝန်ဆောင်မှုစကားပြော',
        ja: 'ビジネス日本語・接客敬語',
      }),
      color: '#ec4899',
      targetHours: 30,
      archived: false,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}subject-3`,
      name: pick(lang, {
        en: 'Brand Marketing & E-Commerce',
        my: 'Brand Marketing နှင့် အွန်လိုင်းဈေးကွက်',
        ja: 'SNSマーケティング・EC運営',
      }),
      color: '#10b981',
      targetHours: 25,
      archived: false,
      createdAt: nowIso,
    },
  ];

  const studySessions: StudySession[] = [
    {
      id: `${DEMO_ID_PREFIX}session-1`,
      subjectId: `${DEMO_ID_PREFIX}subject-1`,
      date: today,
      durationMinutes: 60,
      mode: 'pomodoro',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-2`,
      subjectId: `${DEMO_ID_PREFIX}subject-3`,
      date: today,
      durationMinutes: 45,
      mode: 'timer',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-3`,
      subjectId: `${DEMO_ID_PREFIX}subject-2`,
      date: yesterday,
      durationMinutes: 75,
      mode: 'pomodoro',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-4`,
      subjectId: `${DEMO_ID_PREFIX}subject-3`,
      date: getAddDaysDateString(today, -2),
      durationMinutes: 55,
      mode: 'manual',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-5`,
      subjectId: `${DEMO_ID_PREFIX}subject-1`,
      date: getAddDaysDateString(today, -3),
      durationMinutes: 80,
      mode: 'pomodoro',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-6`,
      subjectId: `${DEMO_ID_PREFIX}subject-2`,
      date: getAddDaysDateString(today, -4),
      durationMinutes: 65,
      mode: 'timer',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-7`,
      subjectId: `${DEMO_ID_PREFIX}subject-1`,
      date: getAddDaysDateString(today, -5),
      durationMinutes: 50,
      mode: 'pomodoro',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}session-8`,
      subjectId: `${DEMO_ID_PREFIX}subject-3`,
      date: getAddDaysDateString(today, -6),
      durationMinutes: 70,
      mode: 'manual',
      createdAt: nowIso,
    },
  ];

  const habits: Habit[] = [
    {
      id: `${DEMO_ID_PREFIX}habit-1`,
      name: pick(lang, {
        en: 'Read 1 Business / Brand Case Study',
        my: 'စီးပွားရေးနှင့် Brand Case Study ၁ ပုဒ် ဖတ်ရန်',
        ja: 'ビジネス・ブランド事例記事を1本読む',
      }),
      category: 'Study',
      targetFrequency: 'daily',
      color: '#3b82f6',
      archived: false,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}habit-2`,
      name: pick(lang, {
        en: 'Evening Pilates & Skincare Routine',
        my: 'ညနေပိုင်း Pilates နှင့် Skincare ဂရုစိုက်ရန်',
        ja: '夜のピラティス＆スキンケア習慣',
      }),
      category: 'Health',
      targetFrequency: 'daily',
      color: '#ec4899',
      archived: false,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}habit-3`,
      name: pick(lang, {
        en: 'Pack Homemade Bento (Save Lunch Money)',
        my: 'နေ့လယ်စာ Bento ကိုယ်တိုင်ချက်ထည့်ရန်',
        ja: 'お弁当を手作りしてランチ代を節約',
      }),
      category: 'Personal',
      targetFrequency: 'weekdays',
      color: '#10b981',
      archived: false,
      createdAt: nowIso,
    },
  ];

  const habitLogs: HabitLog[] = [];
  for (let offset = 0; offset < 6; offset++) {
    const d = getAddDaysDateString(today, -offset);
    habitLogs.push({
      id: `${DEMO_ID_PREFIX}hlog-1-${offset}`,
      habitId: `${DEMO_ID_PREFIX}habit-1`,
      date: d,
      completed: true,
      createdAt: nowIso,
    });
    if (offset % 2 === 0 || offset < 3) {
      habitLogs.push({
        id: `${DEMO_ID_PREFIX}hlog-2-${offset}`,
        habitId: `${DEMO_ID_PREFIX}habit-2`,
        date: d,
        completed: true,
        createdAt: nowIso,
      });
    }
    if (offset >= 1 && offset <= 4) {
      habitLogs.push({
        id: `${DEMO_ID_PREFIX}hlog-3-${offset}`,
        habitId: `${DEMO_ID_PREFIX}habit-3`,
        date: d,
        completed: true,
        createdAt: nowIso,
      });
    }
  }

  const nextMonth1st = getNextMonthDay(today, 1);
  const nextMonth25th = getNextMonthDay(today, 25);

  const recurringTransactions: RecurringTransaction[] = [
    {
      id: `${DEMO_ID_PREFIX}rec-1`,
      type: 'income',
      amount: amounts.salary,
      category: 'Part-time',
      description: pick(lang, {
        en: 'Select Shop Baito Monthly Paycheck',
        my: 'Select Shop အချိန်ပိုင်းအလုပ် လစာ',
        ja: 'アパレル・雑貨ショップ バイト給与',
      }),
      frequency: 'monthly',
      startDate: `${currentMonth}-01`,
      nextDueDate: nextMonth1st,
      lastGeneratedDate: `${currentMonth}-01`,
      enabled: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}rec-2`,
      type: 'expense',
      amount: amounts.rent,
      category: 'Rent',
      description: pick(lang, {
        en: "Women's Studio / Sharehouse Rent",
        my: 'အမျိုးသမီးအဆောင် / Studio လစဉ်အခန်းခ',
        ja: '女性専用シェアハウス家賃（毎月）',
      }),
      frequency: 'monthly',
      startDate: `${currentMonth}-01`,
      nextDueDate: nextMonth1st,
      lastGeneratedDate: `${currentMonth}-01`,
      enabled: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}rec-3`,
      type: 'expense',
      amount: amounts.phone,
      category: 'Other',
      description: pick(lang, {
        en: 'Mobile SIM & Canva Pro Subscription',
        my: 'ဖုန်း SIM နှင့် Canva Pro လစဉ်ကြေး',
        ja: 'スマホ通信費・Canva Pro利用料',
      }),
      frequency: 'monthly',
      startDate: `${currentMonth}-25`,
      nextDueDate: nextMonth25th,
      enabled: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const transactions: Transaction[] = [
    {
      id: `${DEMO_ID_PREFIX}tx-1`,
      type: 'income',
      amount: amounts.salary,
      category: 'Part-time',
      date: `${currentMonth}-01`,
      description: pick(lang, {
        en: 'Select Shop Baito Monthly Paycheck',
        my: 'Select Shop အချိန်ပိုင်းအလုပ် လစာ',
        ja: 'アパレル・雑貨ショップ バイト給与',
      }),
      recurringRuleId: `${DEMO_ID_PREFIX}rec-1`,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-2`,
      type: 'expense',
      amount: amounts.rent,
      category: 'Rent',
      date: `${currentMonth}-01`,
      description: pick(lang, {
        en: "Women's Studio / Sharehouse Rent",
        my: 'အမျိုးသမီးအဆောင် / Studio လစဉ်အခန်းခ',
        ja: '女性専用シェアハウス家賃（毎月）',
      }),
      recurringRuleId: `${DEMO_ID_PREFIX}rec-2`,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-3`,
      type: 'income',
      amount: amounts.partTime,
      category: 'Salary',
      date: today,
      description: pick(lang, {
        en: 'Handmade Gift Set Trial Sales',
        my: 'လက်လုပ် Gift Set အစမ်းရောင်းရငွေ',
        ja: 'ハンドメイドギフト試作販売売上',
      }),
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-4`,
      type: 'expense',
      amount: amounts.commute,
      category: 'Transportation',
      date: getAddDaysDateString(today, -2),
      description: pick(lang, {
        en: 'Monthly Train Pass (Campus & Shop)',
        my: 'ကျောင်းနှင့် ဆိုင်သွား လစဉ်ရထားလက်မှတ်',
        ja: '通学・通勤定期券（1ヶ月）',
      }),
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-5`,
      type: 'expense',
      amount: amounts.skincare,
      category: 'Shopping',
      date: yesterday,
      description: pick(lang, {
        en: 'Moisturizer & Lip Balm Refill',
        my: 'Skincare Moisturizer နှင့် နှုတ်ခမ်းဆိုးဆေး',
        ja: '保湿クリーム・リップコスメ購入',
      }),
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-6`,
      type: 'expense',
      amount: amounts.book,
      category: 'Education',
      date: yesterday,
      description: pick(lang, {
        en: 'Nissho Boki Level 3 Practice Workbook',
        my: 'Boki 3 စာရင်းကိုင် လေ့ကျင့်ခန်းစာအုပ်',
        ja: '日商簿記3級 テキスト＆問題集',
      }),
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-7`,
      type: 'expense',
      amount: amounts.food,
      category: 'Food',
      date: today,
      description: pick(lang, {
        en: 'Supermarket Fresh Fruit, Matcha & Salad',
        my: 'စူပါမားကတ် သစ်သီး၊ Matcha နှင့် ဟင်းသီးဟင်းရွက်',
        ja: 'スーパーでフルーツ・サラダ・食材購入',
      }),
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-8`,
      type: 'expense',
      amount: amounts.cafe,
      category: 'Food',
      date: today,
      description: pick(lang, {
        en: 'Iced Matcha Latte & Study Cafe Break',
        my: 'ကော်ဖီဆိုင် Matcha Latte နှင့် စာဖတ်နားချိန်',
        ja: 'カフェで抹茶ラテ＆勉強タイム',
      }),
      createdAt: nowIso,
    },
    // Previous months for 6-month Analytics / Finance bar chart
    {
      id: `${DEMO_ID_PREFIX}tx-p1-in`,
      type: 'income',
      amount: amounts.salary + amounts.partTime,
      category: 'Part-time',
      date: `${prevMonth1}-05`,
      description: 'Shop Baito & Side Sales',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-p1-ex`,
      type: 'expense',
      amount: amounts.rent + amounts.food * 8 + amounts.skincare,
      category: 'Rent',
      date: `${prevMonth1}-12`,
      description: 'Monthly Living & Shopping',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-p2-in`,
      type: 'income',
      amount: amounts.salary + Math.round(amounts.partTime * 0.75),
      category: 'Part-time',
      date: `${prevMonth2}-05`,
      description: 'Shop Baito & Side Sales',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-p2-ex`,
      type: 'expense',
      amount: amounts.rent + amounts.food * 7 + amounts.book,
      category: 'Food',
      date: `${prevMonth2}-15`,
      description: 'Monthly Living & Books',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-p3-in`,
      type: 'income',
      amount: amounts.salary + Math.round(amounts.partTime * 0.5),
      category: 'Part-time',
      date: `${prevMonth3}-05`,
      description: 'Shop Baito',
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}tx-p3-ex`,
      type: 'expense',
      amount: amounts.rent + amounts.food * 8,
      category: 'Rent',
      date: `${prevMonth3}-18`,
      description: 'Monthly Living Expenses',
      createdAt: nowIso,
    },
  ];

  const budgets: Budget[] = [
    {
      id: `${DEMO_ID_PREFIX}budget-1`,
      month: currentMonth,
      category: 'Food',
      limitAmount: amounts.foodBudget,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}budget-2`,
      month: currentMonth,
      category: 'Rent',
      limitAmount: amounts.rentBudget,
      createdAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}budget-3`,
      month: currentMonth,
      category: 'Shopping',
      limitAmount: amounts.shoppingBudget,
      createdAt: nowIso,
    },
  ];

  const savingsGoals: SavingsGoal[] = [
    {
      id: `${DEMO_ID_PREFIX}savgoal-1`,
      name: pick(lang, {
        en: 'Emergency Living Fund',
        my: 'အရေးပေါ်သုံး စုငွေ',
        ja: '緊急生活防衛資金',
      }),
      targetAmount: amounts.rent * 3,
      color: '#10b981',
      notes: pick(lang, {
        en: '3 months of rent & essentials reserve',
        my: '၃ လစာ အခန်းခနှင့် နေထိုင်စရိတ် အရန်ငွေ',
        ja: '家賃・生活費3ヶ月分の安心リザーブ',
      }),
      archived: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}savgoal-2`,
      name: pick(lang, {
        en: 'Online Shop Seed Capital',
        my: 'အွန်လိုင်း Brand စတင်ရန် မတည်ငွေ',
        ja: 'ハンドメイドブランド開業資金',
      }),
      targetAmount: amounts.salary * 2,
      color: '#3b82f6',
      notes: pick(lang, {
        en: 'Packaging, wax, jars & test launch inventory',
        my: 'Packaging ဘူး၊ ဖယောင်းတိုင်ကုန်ကြမ်းနှင့် စမ်းသပ်မတည်ငွေ',
        ja: '資材・試作材料・初期在庫のための積立',
      }),
      archived: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}savgoal-3`,
      name: pick(lang, {
        en: 'Homecoming & Travel Reserve',
        my: 'မိသားစုထံပြန် / ခရီးစရိတ် စုငွေ',
        ja: '帰省・旅行積立',
      }),
      targetAmount: amounts.salary,
      color: '#8b5cf6',
      archived: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const savingEntries: SavingEntry[] = [
    {
      id: `${DEMO_ID_PREFIX}sav-1`,
      goalId: `${DEMO_ID_PREFIX}savgoal-1`,
      type: 'deposit',
      amount: Math.round(amounts.rent * 0.9),
      date: `${prevMonth2}-26`,
      note: pick(lang, {
        en: 'Monthly baito savings transfer',
        my: 'အချိန်ပိုင်းအလုပ် လစာမှ ခွဲစုငွေ',
        ja: 'バイト給料からの先取り貯金',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}sav-2`,
      goalId: `${DEMO_ID_PREFIX}savgoal-1`,
      type: 'deposit',
      amount: Math.round(amounts.rent * 0.7),
      date: `${prevMonth1}-26`,
      note: pick(lang, {
        en: 'Monthly savings transfer',
        my: 'လစဉ်စုငွေ ထည့်သွင်းမှု',
        ja: '毎月の積立',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}sav-3`,
      goalId: `${DEMO_ID_PREFIX}savgoal-1`,
      type: 'deposit',
      amount: Math.round(amounts.partTime * 0.45),
      date: today,
      note: pick(lang, {
        en: 'Saved from bento lunch budget',
        my: 'Bento ချက်စားပြီး ကျန်ငွေ ခွဲစုခြင်း',
        ja: 'お弁当節約分の貯金',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}sav-4`,
      goalId: `${DEMO_ID_PREFIX}savgoal-2`,
      type: 'deposit',
      amount: amounts.partTime,
      date: `${prevMonth1}-18`,
      note: pick(lang, {
        en: 'Initial seed fund deposit',
        my: 'ကနဦး မတည်ငွေ ထည့်သွင်းခြင်း',
        ja: '初期仕入れ用の積立',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}sav-5`,
      goalId: `${DEMO_ID_PREFIX}savgoal-2`,
      type: 'deposit',
      amount: Math.round(amounts.partTime * 0.8),
      date: yesterday,
      note: pick(lang, {
        en: 'Gift set trial profit saved',
        my: 'Gift Set အစမ်းရောင်းအမြတ် ခွဲစုငွေ',
        ja: 'テスト販売利益を積立',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}sav-6`,
      goalId: `${DEMO_ID_PREFIX}savgoal-2`,
      type: 'withdraw',
      amount: amounts.skincare,
      date: today,
      note: pick(lang, {
        en: 'Sample jars & thank-you cards print',
        my: 'ဖန်ခွက်နမူနာနှင့် Thank-you card ပုံနှိပ်ခ',
        ja: 'サンプル容器・カード印刷費として出金',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}sav-7`,
      goalId: `${DEMO_ID_PREFIX}savgoal-3`,
      type: 'deposit',
      amount: Math.round(amounts.partTime * 0.55),
      date: `${prevMonth1}-28`,
      note: pick(lang, {
        en: 'Autumn extra shift bonus',
        my: 'အချိန်ပို Shift ဘောနပ်စ် စုငွေ',
        ja: 'シフト増額分の積立',
      }),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const journalEntries: JournalEntry[] = [
    {
      id: `${DEMO_ID_PREFIX}journal-1`,
      date: today,
      title: pick(lang, {
        en: 'Customer Display Insights & Small Brand Costing',
        my: 'ဆိုင်ခင်းကျင်းမှု အမြင်သစ်နှင့် ကိုယ်ပိုင် Brand ကုန်ကျစရိတ်တွက်ချက်မှု',
        ja: 'ショップ接客での気づきとブランド原価メモ',
      }),
      content: pick(lang, {
        en: 'During my evening shift at the select shop, I noticed customers loved the pastel ribbon gift bundles near the entrance. After coming home, I calculated packaging margins for my small handmade candle launch.',
        my: 'ဒီနေ့ ဆိုင်မှာ အလုပ်ဆင်းရင်း ဝယ်သူတွေက ဖဲကြိုးလှလှလေးစည်းထားတဲ့ Gift Set တွေကို ပိုစိတ်ဝင်စားတာ သတိထားမိတယ်။ အိမ်ပြန်ရောက်တော့ ကိုယ်တိုင်စမ်းထုတ်မယ့် ဖယောင်းတိုင် Gift Set အတွက် ဘူးခွံနဲ့ ပို့ခတွက်ကြည့်ဖြစ်တယ်။',
        ja: 'ショップのバイト中、入口のパステルリボン付きギフトセットを手に取るお客様がとても多かった。帰宅後、自分の小さなキャンドル販売計画の包材原価を計算してみた。',
      }),
      learned: pick(lang, {
        en: 'Bundling two complementary items lifts average order value more than discounting single products.',
        my: 'ပစ္စည်းတစ်ခုချင်း ဈေးလျှော့ရောင်းတာထက် တွဲဖက်ပစ္စည်း ၂ ခု Gift Set လုပ်ရောင်းတာက Customer အတွက် ပိုဆွဲဆောင်မှုရှိတယ်။',
        ja: '単品値下げよりもセット提案のほうが客単価も満足度も上がりやすい。',
      }),
      improve: pick(lang, {
        en: 'Write down every business expense separately so bookkeeping stays clean.',
        my: 'ကိုယ်ပိုင်သုံးငွေနဲ့ ဆိုင်စမ်းသပ်ကုန်ကျစရိတ်ကို စာရင်းခွဲမှတ်ထားမယ်။',
        ja: '個人の生活費と販売テストの経費を分けて記録するようにする。',
      }),
      mood: 'great',
      pinned: true,
      pinnedAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}journal-2`,
      date: yesterday,
      title: pick(lang, {
        en: 'Matcha Cafe Break & Boki Accounting Notes',
        my: 'Matcha သောက်ရင်း Boki စာရင်းကိုင် မှတ်စုရေးဖြစ်တဲ့နေ့',
        ja: 'カフェで簿記ノートとマーケティング整理',
      }),
      content: pick(lang, {
        en: 'Spent an hour at a quiet cafe reviewing journal entries for Nissho Boki 3 and sketching pastel thank-you card ideas for online orders.',
        my: 'ကော်ဖီဆိုင်လေးမှာ Matcha သောက်ရင်း Boki 3 စာရင်းဇယားတွေ လေ့ကျင့်ပြီး အွန်လိုင်းအော်ဒါတွေထဲ ထည့်ပေးမယ့် Thank-you card ဒီဇိုင်းလေး စဉ်းစားဖြစ်တယ်။',
        ja: '静かなカフェで簿記3級の仕訳を復習しながら、オンライン注文に添えるサンキューカードの案を描いた。',
      }),
      learned: pick(lang, {
        en: 'Understanding profit & loss statements makes pricing decisions feel much less stressful.',
        my: 'အရှုံးအမြတ်စာရင်း (P&L) နားလည်လာတော့ ဈေးနှုန်းသတ်မှတ်ရတာ ပိုပြီးယုံကြည်မှုရှိလာတယ်။',
        ja: '損益計算の基本がわかると、商品価格の設定に自信が持てるようになる。',
      }),
      improve: pick(lang, {
        en: 'Take 15 minutes for stretching after long retail shifts.',
        my: 'ဆိုင်မှာ မတ်တပ်ရပ်အလုပ်ဆင်းပြီးတဲ့ညတွေဆို ၁၅ မိနစ် အကြောလျှော့မယ်။',
        ja: '立ち仕事のバイト後は15分ストレッチをして疲れを残さない。',
      }),
      mood: 'good',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const goals: Goal[] = [
    {
      id: `${DEMO_ID_PREFIX}goal-1`,
      title: pick(lang, {
        en: 'Launch Curated Myanmar–Japan Lifestyle Online Shop',
        my: 'မြန်မာ-ဂျပန် Lifestyle & Gift Online Shop လေး စတင်ဖွင့်လှစ်ရန်',
        ja: 'ミャンマー×日本のライフスタイル雑貨オンラインショップ開業',
      }),
      description: pick(lang, {
        en: 'Start a small e-commerce brand featuring natural skincare, scents, and handcrafted gifts for women in Japan.',
        my: 'ဂျပန်ရောက် မိန်းကလေးများအတွက် သဘာဝရနံ့၊ Skincare နှင့် လက်ဆောင်ပစ္စည်း Brand အသေးစား စတင်တည်ထောင်ရန်။',
        ja: '日本在住の女性向けに香り雑貨やナチュラルアイテムを届ける小さなECブランドを立ち上げる。',
      }),
      category: 'Career',
      targetDate: getAddDaysDateString(today, 120),
      progress: 65,
      status: 'active',
      pinned: true,
      pinnedAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: `${DEMO_ID_PREFIX}goal-2`,
      title: pick(lang, {
        en: 'Pass Nissho Boki 3 & Save Seed Capital',
        my: 'စာရင်းကိုင် Boki 3 အောင်မြင်ပြီး လုပ်ငန်းမတည်ငွေ စုဆောင်းရန်',
        ja: '日商簿記3級合格＆開業資金の貯蓄達成',
      }),
      category: 'Finance',
      targetDate: getAddDaysDateString(today, 150),
      progress: 58,
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const projects: Project[] = [
    {
      id: `${DEMO_ID_PREFIX}project-1`,
      title: pick(lang, {
        en: 'Small-Batch Botanical Candle Test Launch',
        my: 'ရနံ့သင်း ဖယောင်းတိုင် Collection အသေးစား စမ်းသပ်ရောင်းချမှု',
        ja: 'オリジナルボタニカルキャンドル初回販売テスト',
      }),
      description: pick(lang, {
        en: 'Prepare first 20 gift sets with custom thank-you cards and sell via Instagram & BASE.',
        my: 'ပထမအသုတ် Gift Set ၂၀ ခုကို Thank-you card များဖြင့် Instagram & BASE မှ စမ်းသပ်ရောင်းချရန်။',
        ja: '初回20セットをオリジナルカード付きで制作し、InstagramとBASEでテスト販売する。',
      }),
      goalId: `${DEMO_ID_PREFIX}goal-1`,
      status: 'active',
      targetDate: inFourDays,
      progress: 75,
      pinned: true,
      pinnedAt: nowIso,
      milestones: [
        {
          id: `${DEMO_ID_PREFIX}ms-1`,
          title: pick(lang, {
            en: 'Source eco-friendly soy wax & glass jars',
            my: 'Soy wax နှင့် ဖန်ခွက် Supplier ရှာဖွေဝယ်ယူခြင်း',
            ja: 'ソイワックスとガラス容器の仕入れ先決定',
          }),
          completed: true,
        },
        {
          id: `${DEMO_ID_PREFIX}ms-2`,
          title: pick(lang, {
            en: 'Design logo sticker & thank-you card in Canva',
            my: 'Canva ဖြင့် Brand Logo စတစ်ကာနှင့် Thank-you card ဆွဲခြင်း',
            ja: 'Canvaでロゴシール・サンキューカード作成',
          }),
          completed: true,
        },
        {
          id: `${DEMO_ID_PREFIX}ms-3`,
          title: pick(lang, {
            en: 'Calculate pricing, packaging & shipping cost',
            my: 'ကုန်ကျစရိတ်၊ Packaging နှင့် ပို့ဆောင်ခ တွက်ချက်ခြင်း',
            ja: '原価・梱包費・送料の利益計算完了',
          }),
          completed: true,
        },
        {
          id: `${DEMO_ID_PREFIX}ms-4`,
          title: pick(lang, {
            en: 'Shoot warm daylight photos for Instagram launch post',
            my: 'Instagram တွင်တင်ရန် Product ဓာတ်ပုံများ ရိုက်ကူးခြင်း',
            ja: 'Instagram投稿用の商品撮影を行う',
          }),
          completed: false,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const reminders: CustomReminder[] = [
    {
      id: `${DEMO_ID_PREFIX}rem-1`,
      title: pick(lang, {
        en: 'Evening Business Notes & Expense Check',
        my: 'ညနေပိုင်း Business မှတ်စုနှင့် အသုံးစရိတ် စစ်ဆေးရန်',
        ja: '夜の売上メモと家計簿チェック',
      }),
      message: pick(lang, {
        en: 'Log today’s shop expenses, check Instagram messages, and prep tomorrow’s bento.',
        my: 'ယနေ့ အသုံးစရိတ်များ သွင်းပြီး မနက်ဖြန် Bento အတွက် ပြင်ဆင်ပါ။',
        ja: '今日の支出を記録して、明日のランチ準備とSNSメッセージを確認しましょう。',
      }),
      date: tomorrow,
      time: '21:30',
      recurrence: 'daily',
      soundEnabled: false,
      enabled: true,
      completed: false,
      snoozedUntilMs: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  return {
    events,
    tasks,
    subjects,
    studySessions,
    habits,
    habitLogs,
    transactions,
    recurringTransactions,
    budgets,
    savingsGoals,
    savingEntries,
    journalEntries,
    goals,
    projects,
    reminders,
  };
}
