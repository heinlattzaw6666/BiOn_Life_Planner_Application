import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BarChart3,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CategorySelectField } from '@/src/components/shared/CategorySelectField';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import { Progress } from '@/src/components/ui/Progress';
import {
  createRecurringTransaction,
  createTransaction,
  db,
  deleteBudget,
  deleteRecurringTransaction,
  deleteTransaction,
  toggleRecurringTransactionEnabled,
  updateRecurringTransaction,
  updateTransaction,
  upsertBudget,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getMergedCategories } from '@/src/lib/categories';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import {
  cn,
  formatCompactNumber,
  formatCurrency,
  formatShortDate,
  getCurrentMonthPrefix,
  getTodayDateString,
  isZeroDecimalCurrency,
} from '@/src/lib/utils';
import {
  budgetInputSchema,
  recurringTransactionInputSchema,
  transactionInputSchema,
  type BudgetInput,
  type RecurringTransactionInput,
  type TransactionInput,
} from '@/src/lib/validation';
import type {
  AppSettings,
  Budget,
  ExpenseCategory,
  RecurringTransaction,
  RecurringTransactionFrequency,
  Transaction,
} from '@/src/types/models';

interface FinanceViewProps {
  settings: AppSettings;
}

interface FinanceTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
    dataKey?: string;
  }>;
  currency: AppSettings['currency'];
}

function FinanceChartTooltip({ active, label, payload, currency }: FinanceTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-zinc-200/90 bg-white/95 px-3 py-2 shadow-lg dark:border-white/[0.1] dark:bg-[#111318]/95 backdrop-blur-md text-xs">
      {label ? (
        <p className="mb-1.5 font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
          {label}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const color =
            entry.dataKey === 'income'
              ? '#10b981'
              : entry.dataKey === 'expense' || entry.dataKey === 'amount'
                ? '#f43f5e'
                : entry.color || '#10b981';
          return (
            <div
              key={`${entry.dataKey ?? idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-mono-num font-semibold tabular-nums" style={{ color }}>
                {formatCurrency(Number(entry.value ?? 0), currency)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FinanceView({ settings }: FinanceViewProps) {
  const t = getTranslations(settings.language);
  const today = getTodayDateString(settings.timezone);
  const currentMonth = getCurrentMonthPrefix(settings.timezone);

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const chartHoverCursor = {
    fill: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
  };

  const [selectedMonth, setSelectedMonth] = React.useState(currentMonth);
  const [typeFilter, setTypeFilter] = React.useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [searchQuery, setSearchQuery] = React.useState('');

  // Transaction modal state (Create / Edit)
  const [txDialogOpen, setTxDialogOpen] = React.useState(false);
  const [editingTx, setEditingTx] = React.useState<Transaction | null>(null);
  const [txError, setTxError] = React.useState<string | null>(null);

  // Delete confirmation state
  const [deletingTx, setDeletingTx] = React.useState<Transaction | null>(null);
  const [deletingBudget, setDeletingBudget] = React.useState<Budget | null>(null);
  const [deletingRecurring, setDeletingRecurring] = React.useState<RecurringTransaction | null>(null);

  // Budget modal state
  const [budgetDialogOpen, setBudgetDialogOpen] = React.useState(false);
  const [budgetError, setBudgetError] = React.useState<string | null>(null);

  // Recurring Transaction modal state
  const [recurringDialogOpen, setRecurringDialogOpen] = React.useState(false);
  const [editingRecurring, setEditingRecurring] = React.useState<RecurringTransaction | null>(null);
  const [recurringError, setRecurringError] = React.useState<string | null>(null);

  const { data: allTransactions = [], isLoading: txLoading } = useLiveQuery<Transaction[]>(
    () => db.transactions.toArray(),
    []
  );
  const { data: monthBudgets = [] } = useLiveQuery<Budget[]>(
    () => db.budgets.where('month').equals(selectedMonth).toArray(),
    [selectedMonth]
  );
  const { data: recurringRules = [] } = useLiveQuery<RecurringTransaction[]>(
    () => db.recurringTransactions.toArray(),
    []
  );

  const txForm = useForm<TransactionInput>({
    resolver: zodResolver(transactionInputSchema),
    defaultValues: {
      type: 'expense',
      amount: 1000,
      category: 'Food',
      date: today,
      description: '',
    },
  });

  const budgetForm = useForm<BudgetInput>({
    resolver: zodResolver(budgetInputSchema),
    defaultValues: {
      month: selectedMonth,
      category: 'Food',
      limitAmount: 30000,
    },
  });

  const recurringForm = useForm<RecurringTransactionInput>({
    resolver: zodResolver(recurringTransactionInputSchema),
    defaultValues: {
      type: 'expense',
      amount: 10000,
      category: 'Rent',
      description: '',
      frequency: 'monthly',
      startDate: today,
      enabled: true,
    },
  });

  const watchedTxType = txForm.watch('type');
  const watchedRecurringType = recurringForm.watch('type');

  const openCreateTx = () => {
    setEditingTx(null);
    setTxError(null);
    const defaultDate = today.startsWith(selectedMonth) ? today : `${selectedMonth}-01`;
    txForm.reset({
      type: 'expense',
      amount: 1000,
      category: 'Food',
      date: defaultDate,
      description: '',
    });
    setTxDialogOpen(true);
  };

  const openEditTx = (tx: Transaction) => {
    setEditingTx(tx);
    setTxError(null);
    txForm.reset({
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      date: tx.date,
      description: tx.description,
    });
    setTxDialogOpen(true);
  };

  const openBudgetDialog = (presetCategory?: ExpenseCategory, presetLimit?: number) => {
    setBudgetError(null);
    budgetForm.reset({
      month: selectedMonth,
      category: presetCategory ?? 'Food',
      limitAmount: presetLimit ?? 30000,
    });
    setBudgetDialogOpen(true);
  };

  const openCreateRecurring = () => {
    setEditingRecurring(null);
    setRecurringError(null);
    recurringForm.reset({
      type: 'expense',
      amount: 10000,
      category: 'Rent',
      description: '',
      frequency: 'monthly',
      startDate: today,
      enabled: true,
    });
    setRecurringDialogOpen(true);
  };

  const openEditRecurring = (rule: RecurringTransaction) => {
    setEditingRecurring(rule);
    setRecurringError(null);
    recurringForm.reset({
      type: rule.type,
      amount: rule.amount,
      category: rule.category,
      description: rule.description,
      frequency: rule.frequency,
      startDate: rule.startDate,
      enabled: rule.enabled,
    });
    setRecurringDialogOpen(true);
  };

  const handleSaveTx = txForm.handleSubmit(async (values) => {
    try {
      setTxError(null);
      if (editingTx) {
        await updateTransaction(editingTx.id, values);
      } else {
        await createTransaction(values);
      }
      setTxDialogOpen(false);
    } catch (err) {
      setTxError(err instanceof Error ? err.message : 'Failed to save transaction');
    }
  });

  const handleConfirmDeleteTx = async () => {
    if (!deletingTx) return;
    await deleteTransaction(deletingTx.id);
    setDeletingTx(null);
  };

  const handleSaveBudget = budgetForm.handleSubmit(async (values) => {
    try {
      setBudgetError(null);
      await upsertBudget({ ...values, month: selectedMonth });
      setBudgetDialogOpen(false);
    } catch (err) {
      setBudgetError(err instanceof Error ? err.message : 'Failed to save budget');
    }
  });

  const handleSaveRecurring = recurringForm.handleSubmit(async (values) => {
    try {
      setRecurringError(null);
      if (editingRecurring) {
        await updateRecurringTransaction(editingRecurring.id, values, today);
      } else {
        await createRecurringTransaction(values, today);
      }
      setRecurringDialogOpen(false);
    } catch (err) {
      setRecurringError(err instanceof Error ? err.message : 'Failed to save recurring rule');
    }
  });

  const handleConfirmDeleteRecurring = async () => {
    if (!deletingRecurring) return;
    await deleteRecurringTransaction(deletingRecurring.id);
    setDeletingRecurring(null);
  };

  // Monthly aggregates
  const allFilterCategories = React.useMemo(() => {
    const expenseCats = getMergedCategories(
      'expense',
      settings.customCategories,
      allTransactions.filter((tx) => tx.type === 'expense').map((tx) => tx.category)
    );
    const incomeCats = getMergedCategories(
      'income',
      settings.customCategories,
      allTransactions.filter((tx) => tx.type === 'income').map((tx) => tx.category)
    );
    const seen = new Set<string>();
    const combined: string[] = [];
    for (const c of [...expenseCats, ...incomeCats]) {
      const key = c.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      combined.push(c);
    }
    return combined;
  }, [settings.customCategories, allTransactions]);

  const monthTransactions = React.useMemo(
    () => allTransactions.filter((tx) => tx.date.startsWith(selectedMonth)),
    [allTransactions, selectedMonth]
  );

  const monthlyIncome = React.useMemo(
    () =>
      monthTransactions
        .filter((tx) => tx.type === 'income')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [monthTransactions]
  );

  const monthlyExpense = React.useMemo(
    () =>
      monthTransactions
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [monthTransactions]
  );

  const netCashflow = monthlyIncome - monthlyExpense;

  // Filtered ledger list
  const filteredTransactions = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return monthTransactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          tx.description.toLowerCase().includes(q) || tx.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [monthTransactions, typeFilter, categoryFilter, searchQuery]);

  // Category spending totals for selected month
  const expenseByCategory = React.useMemo(() => {
    const totals = new Map<ExpenseCategory, number>();
    for (const tx of monthTransactions) {
      if (tx.type === 'expense') {
        totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      }
    }
    return totals;
  }, [monthTransactions]);

  const budgetRows = React.useMemo(() => {
    const budgetMap = new Map<ExpenseCategory, Budget>();
    for (const b of monthBudgets) {
      budgetMap.set(b.category, b);
    }

    const categoriesToShow = new Set<ExpenseCategory>([
      ...monthBudgets.map((b) => b.category),
      ...Array.from(expenseByCategory.keys()),
    ]);

    return Array.from(categoriesToShow)
      .map((category) => {
        const spent = expenseByCategory.get(category) ?? 0;
        const budget = budgetMap.get(category) ?? null;
        const limit = budget?.limitAmount ?? 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return { category, spent, budget, limit, pct };
      })
      .sort((a, b) => b.spent - a.spent);
  }, [monthBudgets, expenseByCategory]);

  const sixMonthChartData = React.useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(Date.UTC(y, m - 1 - i, 1));
      months.push(dt.toISOString().slice(0, 7));
    }
    return months.map((mon) => {
      const txs = allTransactions.filter((t) => t.date.startsWith(mon));
      return {
        month: mon.slice(2),
        income: txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [allTransactions, selectedMonth]);

  const categoryChartData = React.useMemo(
    () =>
      Array.from(expenseByCategory.entries())
        .map(([category, amount]) => ({
          category,
          displayCategory: translateCategory(settings.language, category),
          amount,
        }))
        .sort((a, b) => b.amount - a.amount),
    [expenseByCategory, settings.language]
  );

  const sortedRecurringRules = React.useMemo(
    () =>
      [...recurringRules].sort((a, b) => {
        if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
        if (a.nextDueDate !== b.nextDueDate) return a.nextDueDate.localeCompare(b.nextDueDate);
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [recurringRules]
  );

  const getFrequencyLabel = (freq: RecurringTransactionFrequency): string => {
    switch (freq) {
      case 'daily':
        return t.finance.freqDaily;
      case 'weekly':
        return t.finance.freqWeekly;
      case 'monthly':
        return t.finance.freqMonthly;
      case 'yearly':
        return t.finance.freqYearly;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Month Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.finance.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.finance.subtitlePrefix} {settings.currency}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value || currentMonth)}
            aria-label={t.finance.date}
            className="w-44 sm:w-40 min-h-[44px] text-base sm:text-xs font-mono-num"
          />
          <Button variant="outline" size="sm" onClick={() => openBudgetDialog()}>
            <Wallet className="h-3.5 w-3.5" />
            <span>{t.finance.setBudget}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateTx}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.finance.addTransaction}</span>
          </Button>
        </div>
      </div>

      {/* Monthly 3-Card Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.finance.incomeLabel} ({selectedMonth})
            </p>
            <p className="mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-emerald-600 dark:text-emerald-400 truncate">
              {formatCurrency(monthlyIncome, settings.currency)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.finance.expensesLabel} ({selectedMonth})
            </p>
            <p className="mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-rose-600 dark:text-rose-400 truncate">
              {formatCurrency(monthlyExpense, settings.currency)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.finance.netCashflow}
            </p>
            <p
              className={cn(
                'mt-2 font-mono-num text-xl sm:text-2xl font-semibold truncate',
                netCashflow > 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : netCashflow < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
              )}
            >
              {formatCurrency(netCashflow, settings.currency)}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Finance Recharts Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle>{t.finance.trendTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sixMonthChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.22} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis
                    width={56}
                    domain={[0, 'auto']}
                    padding={{ top: 18, bottom: 0 }}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickFormatter={(val) => formatCompactNumber(Number(val))}
                  />
                  <Tooltip
                    cursor={chartHoverCursor}
                    content={<FinanceChartTooltip currency={settings.currency} />}
                  />
                  <Bar
                    dataKey="income"
                    name={t.finance.incomeLabel}
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    barSize={24}
                    isAnimationActive
                    animationDuration={500}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="expense"
                    name={t.finance.expensesLabel}
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                    barSize={24}
                    isAnimationActive
                    animationDuration={500}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle>{t.finance.spendingByCategory} ({selectedMonth})</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryChartData.length === 0 ? (
              <div className="h-52 flex flex-col items-center justify-center px-4 text-center">
                <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center mb-3 text-zinc-400 dark:text-zinc-500">
                  <BarChart3 className="h-4.5 w-4.5" />
                </div>
                <p className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                  {t.finance.noExpensesForMonth} {selectedMonth}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3.5 h-8 px-3 text-xs rounded-xl"
                  onClick={openCreateTx}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.finance.addTransaction}</span>
                </Button>
              </div>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.22} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      tickFormatter={(val) => formatCompactNumber(Number(val))}
                    />
                    <YAxis
                      type="category"
                      dataKey="displayCategory"
                      width={90}
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                    />
                    <Tooltip
                      cursor={chartHoverCursor}
                      content={<FinanceChartTooltip currency={settings.currency} />}
                    />
                    <Bar
                      dataKey="amount"
                      name={t.finance.spentLabel}
                      fill="#f43f5e"
                      radius={[0, 6, 6, 0]}
                      barSize={20}
                      isAnimationActive
                      animationDuration={500}
                      animationEasing="ease-out"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Transaction Ledger (7 cols) */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle>{t.finance.transactionsTitle} ({filteredTransactions.length})</CardTitle>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-white/[0.05]">
              {(['all', 'expense', 'income'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer',
                    typeFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {tab === 'all'
                    ? t.finance.tabAll
                    : tab === 'expense'
                      ? t.finance.tabExpense
                      : t.finance.tabIncome}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.finance.searchPlaceholder}
                  aria-label={t.finance.searchPlaceholder}
                  className="pl-9"
                />
              </div>

              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label={t.finance.category}
              >
                <option value="all">{t.common.allCategories}</option>
                {allFilterCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {translateCategory(settings.language, cat)}
                  </option>
                ))}
              </Select>
            </div>

            {txLoading ? (
              <div className="space-y-2.5 py-2">
                <div className="h-12 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
                <div className="h-12 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.finance.noTxFound} {selectedMonth}
                </p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={openCreateTx}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.finance.addFirstTx}</span>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                {filteredTransactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words sm:truncate">
                        {tx.description}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {translateCategory(settings.language, tx.category)} ·{' '}
                        {formatShortDate(tx.date, settings.dateFormat, settings.language)} ·{' '}
                        {tx.type === 'income' ? t.finance.tabIncome : t.finance.tabExpense}
                        {tx.recurringRuleId ? ` · ${t.finance.autoLoggedLabel}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <span
                        className={cn(
                          'font-mono-num text-sm font-semibold whitespace-nowrap mr-1',
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        )}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, settings.currency)}
                      </span>

                      <button
                        type="button"
                        onClick={() => openEditTx(tx)}
                        aria-label={`${t.common.edit} ${tx.description}`}
                        title={t.common.edit}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingTx(tx)}
                        aria-label={`${t.common.delete} ${tx.description}`}
                        title={t.common.delete}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Budgets & Category Breakdown (5 cols) */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>{t.finance.monthlyBudgetsTitle}</CardTitle>
            <button
              type="button"
              onClick={() => openBudgetDialog()}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
            >
              {t.finance.addBudgetLink}
            </button>
          </CardHeader>
          <CardContent>
            {budgetRows.length === 0 ? (
              <div className="py-7 px-4 text-center">
                <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400 dark:text-zinc-500">
                  <Wallet className="h-4.5 w-4.5" />
                </div>
                <p className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                  {t.finance.noBudgetsYet} {selectedMonth}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3.5 h-8 px-3 text-xs rounded-xl"
                  onClick={() => openBudgetDialog()}
                >
                  {t.finance.setCategoryBudget}
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                {budgetRows.map((row) => {
                  const hasLimit = row.limit > 0;
                  const isOver = hasLimit && row.spent > row.limit;
                  const isNear = hasLimit && !isOver && row.pct >= 80;
                  const catLabel = translateCategory(settings.language, row.category);

                  return (
                    <li key={row.category} className="py-3 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {catLabel}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums break-words">
                            {formatCurrency(row.spent, settings.currency)}
                            {hasLimit
                              ? ` ${t.finance.ofWord} ${formatCurrency(row.limit, settings.currency)} · ${
                                  isOver
                                    ? t.finance.overBudget
                                    : isNear
                                      ? t.finance.nearLimit
                                      : t.finance.onTrack
                                }`
                              : ` ${t.finance.spentNoBudget}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              openBudgetDialog(
                                row.category,
                                row.limit > 0 ? row.limit : 20000
                              )
                            }
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                          >
                            {hasLimit ? t.finance.editLimit : t.finance.setLimit}
                          </button>
                          {row.budget ? (
                            <button
                              type="button"
                              onClick={() => setDeletingBudget(row.budget!)}
                              aria-label={`${t.common.delete} ${catLabel}`}
                              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </div>

                      {hasLimit ? (
                        <Progress
                          value={Math.min(100, row.pct)}
                          barClassName={
                            isOver
                              ? 'bg-rose-600 dark:bg-rose-500'
                              : isNear
                                ? 'bg-amber-500 dark:bg-amber-400'
                                : 'bg-emerald-600 dark:bg-emerald-500'
                          }
                          label={`${catLabel} ${row.pct}%`}
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recurring Income & Expenses */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <CardTitle>
                  {t.finance.recurringTitle} ({sortedRecurringRules.length})
                </CardTitle>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.finance.recurringSubtitle}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={openCreateRecurring}>
              <Plus className="h-3.5 w-3.5" />
              <span>{t.finance.addRecurring}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {sortedRecurringRules.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
                {t.finance.noRecurringYet}
              </p>
              <Button variant="secondary" size="sm" onClick={openCreateRecurring}>
                <Plus className="h-3.5 w-3.5" />
                <span>{t.finance.addFirstRecurring}</span>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
              {sortedRecurringRules.map((rule) => (
                <li
                  key={rule.id}
                  className={cn(
                    'py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3',
                    !rule.enabled && 'opacity-60'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words sm:truncate">
                      {rule.description}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {translateCategory(settings.language, rule.category)} ·{' '}
                      {getFrequencyLabel(rule.frequency)} ·{' '}
                      {t.finance.nextDuePrefix}{' '}
                      {formatShortDate(rule.nextDueDate, settings.dateFormat, settings.language)} ·{' '}
                      {rule.enabled ? t.finance.activeStatus : t.finance.pausedStatus}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
                    <span
                      className={cn(
                        'font-mono-num text-sm font-semibold whitespace-nowrap mr-1',
                        rule.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {rule.type === 'income' ? '+' : '-'}
                      {formatCurrency(rule.amount, settings.currency)}
                    </span>

                    <button
                      type="button"
                      onClick={() => void toggleRecurringTransactionEnabled(rule.id, today)}
                      aria-label={rule.enabled ? t.finance.pauseRule : t.finance.resumeRule}
                      title={rule.enabled ? t.finance.pauseRule : t.finance.resumeRule}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 transition-colors cursor-pointer"
                    >
                      {rule.enabled ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditRecurring(rule)}
                      aria-label={`${t.common.edit} ${rule.description}`}
                      title={t.common.edit}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingRecurring(rule)}
                      aria-label={`${t.common.delete} ${rule.description}`}
                      title={t.common.delete}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Transaction Dialog */}
      <Dialog
        open={txDialogOpen}
        onClose={() => setTxDialogOpen(false)}
        title={editingTx ? t.finance.editTxTitle : t.finance.addTxTitle}
        description={t.finance.txDialogDesc}
      >
        <form onSubmit={handleSaveTx} className="space-y-3.5">
          {txError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {txError}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fin-tx-type">{t.finance.type}</Label>
              <Select
                id="fin-tx-type"
                {...txForm.register('type', {
                  onChange: (e) => {
                    const nextType = e.target.value as 'income' | 'expense';
                    txForm.setValue(
                      'category',
                      nextType === 'income' ? 'Part-time' : 'Food'
                    );
                  },
                })}
              >
                <option value="expense">{t.finance.tabExpense}</option>
                <option value="income">{t.finance.tabIncome}</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="fin-tx-amount">{t.finance.amount} ({settings.currency})</Label>
              <Input
                id="fin-tx-amount"
                type="number"
                step={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
                min={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
                className="font-mono-num"
                {...txForm.register('amount', { valueAsNumber: true })}
              />
              {txForm.formState.errors.amount ? (
                <p className="mt-1 text-xs text-red-500">
                  {txForm.formState.errors.amount.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CategorySelectField
              id="fin-tx-category"
              label={t.finance.category}
              scope={watchedTxType === 'income' ? 'income' : 'expense'}
              value={txForm.watch('category')}
              onChange={(nextCat) =>
                txForm.setValue('category', nextCat, { shouldDirty: true, shouldValidate: true })
              }
              language={settings.language}
              extraValues={editingTx ? [editingTx.category] : []}
            />

            <div>
              <Label htmlFor="fin-tx-date">{t.finance.date}</Label>
              <Input id="fin-tx-date" type="date" {...txForm.register('date')} />
            </div>
          </div>

          <div>
            <Label htmlFor="fin-tx-desc">{t.finance.description}</Label>
            <Input
              id="fin-tx-desc"
              placeholder={t.finance.descPlaceholder}
              {...txForm.register('description')}
              autoFocus
            />
            {txForm.formState.errors.description ? (
              <p className="mt-1 text-xs text-red-500">
                {txForm.formState.errors.description.message}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setTxDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={txForm.formState.isSubmitting}>
              {editingTx ? t.common.saveChanges : t.finance.addTransaction}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Set / Edit Monthly Budget Dialog */}
      <Dialog
        open={budgetDialogOpen}
        onClose={() => setBudgetDialogOpen(false)}
        title={`${t.finance.budgetDialogTitle} (${selectedMonth})`}
        description={t.finance.budgetDialogDesc}
      >
        <form onSubmit={handleSaveBudget} className="space-y-3.5">
          {budgetError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {budgetError}
            </div>
          ) : null}

          <CategorySelectField
            id="fin-budget-category"
            label={t.finance.expenseCategory}
            scope="expense"
            value={budgetForm.watch('category')}
            onChange={(nextCat) =>
              budgetForm.setValue('category', nextCat, { shouldDirty: true, shouldValidate: true })
            }
            language={settings.language}
            extraValues={monthBudgets.map((b) => b.category)}
          />

          <div>
            <Label htmlFor="fin-budget-limit">{t.finance.monthlyLimit} ({settings.currency})</Label>
            <Input
              id="fin-budget-limit"
              type="number"
              step={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
              min={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
              className="font-mono-num"
              {...budgetForm.register('limitAmount', { valueAsNumber: true })}
            />
            {budgetForm.formState.errors.limitAmount ? (
              <p className="mt-1 text-xs text-red-500">
                {budgetForm.formState.errors.limitAmount.message}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setBudgetDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={budgetForm.formState.isSubmitting}>
              {t.finance.saveBudget}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Delete Transaction Dialog */}
      <Dialog
        open={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        title={t.finance.deleteTxTitle}
        description={
          deletingTx
            ? `${deletingTx.description} (${formatCurrency(deletingTx.amount, settings.currency)}) · ${formatShortDate(deletingTx.date, settings.dateFormat, settings.language)}`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingTx(null)}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDeleteTx()}>
            {t.common.delete}
          </Button>
        </div>
      </Dialog>

      {/* Confirm Delete Budget Dialog */}
      <Dialog
        open={!!deletingBudget}
        onClose={() => setDeletingBudget(null)}
        title={t.finance.deleteBudgetTitle}
        description={
          deletingBudget
            ? `${translateCategory(settings.language, deletingBudget.category)} (${formatCurrency(deletingBudget.limitAmount, settings.currency)}) · ${deletingBudget.month} — ${t.finance.deleteBudgetConfirm}`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingBudget(null)}>
            {t.common.cancel}
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (deletingBudget) {
                await deleteBudget(deletingBudget.id);
              }
              setDeletingBudget(null);
            }}
          >
            {t.finance.deleteBudgetConfirm}
          </Button>
        </div>
      </Dialog>

      {/* Add / Edit Recurring Transaction Dialog */}
      <Dialog
        open={recurringDialogOpen}
        onClose={() => setRecurringDialogOpen(false)}
        title={editingRecurring ? t.finance.editRecurringTitle : t.finance.addRecurringTitle}
        description={t.finance.recurringDialogDesc}
      >
        <form onSubmit={handleSaveRecurring} className="space-y-3.5">
          {recurringError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {recurringError}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fin-rec-type">{t.finance.type}</Label>
              <Select
                id="fin-rec-type"
                {...recurringForm.register('type', {
                  onChange: (e) => {
                    const nextType = e.target.value as 'income' | 'expense';
                    recurringForm.setValue(
                      'category',
                      nextType === 'income' ? 'Salary' : 'Rent'
                    );
                  },
                })}
              >
                <option value="expense">{t.finance.tabExpense}</option>
                <option value="income">{t.finance.tabIncome}</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="fin-rec-amount">
                {t.finance.amount} ({settings.currency})
              </Label>
              <Input
                id="fin-rec-amount"
                type="number"
                step={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
                min={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
                className="font-mono-num"
                {...recurringForm.register('amount', { valueAsNumber: true })}
              />
              {recurringForm.formState.errors.amount ? (
                <p className="mt-1 text-xs text-red-500">
                  {recurringForm.formState.errors.amount.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CategorySelectField
              id="fin-rec-category"
              label={t.finance.category}
              scope={watchedRecurringType === 'income' ? 'income' : 'expense'}
              value={recurringForm.watch('category')}
              onChange={(nextCat) =>
                recurringForm.setValue('category', nextCat, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              language={settings.language}
              extraValues={editingRecurring ? [editingRecurring.category] : []}
            />

            <div>
              <Label htmlFor="fin-rec-frequency">{t.finance.frequencyLabel}</Label>
              <Select id="fin-rec-frequency" {...recurringForm.register('frequency')}>
                <option value="monthly">{t.finance.freqMonthly}</option>
                <option value="weekly">{t.finance.freqWeekly}</option>
                <option value="daily">{t.finance.freqDaily}</option>
                <option value="yearly">{t.finance.freqYearly}</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fin-rec-start-date">{t.finance.startDateLabel}</Label>
              <Input id="fin-rec-start-date" type="date" {...recurringForm.register('startDate')} />
              {recurringForm.formState.errors.startDate ? (
                <p className="mt-1 text-xs text-red-500">
                  {recurringForm.formState.errors.startDate.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="fin-rec-desc">{t.finance.description}</Label>
              <Input
                id="fin-rec-desc"
                placeholder={t.finance.recurringDescPlaceholder}
                {...recurringForm.register('description')}
                autoFocus
              />
              {recurringForm.formState.errors.description ? (
                <p className="mt-1 text-xs text-red-500">
                  {recurringForm.formState.errors.description.message}
                </p>
              ) : null}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              {...recurringForm.register('enabled')}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>{t.finance.enableRecurringLabel}</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setRecurringDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={recurringForm.formState.isSubmitting}>
              {editingRecurring ? t.common.saveChanges : t.finance.addRecurring}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Delete Recurring Rule Dialog */}
      <Dialog
        open={!!deletingRecurring}
        onClose={() => setDeletingRecurring(null)}
        title={t.finance.deleteRecurringTitle}
        description={
          deletingRecurring
            ? `${deletingRecurring.description} (${formatCurrency(deletingRecurring.amount, settings.currency)}) — ${t.finance.deleteRecurringDesc}`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingRecurring(null)}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDeleteRecurring()}>
            {t.common.delete}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
