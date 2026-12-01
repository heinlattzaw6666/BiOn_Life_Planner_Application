import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Search, Trash2, Wallet } from 'lucide-react';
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
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import { Progress } from '@/src/components/ui/Progress';
import {
  createTransaction,
  db,
  deleteBudget,
  deleteTransaction,
  updateTransaction,
  upsertBudget,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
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
  transactionInputSchema,
  type BudgetInput,
  type TransactionInput,
} from '@/src/lib/validation';
import type {
  AppSettings,
  Budget,
  ExpenseCategory,
  Transaction,
} from '@/src/types/models';

interface FinanceViewProps {
  settings: AppSettings;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Rent',
  'Education',
  'Shopping',
  'Entertainment',
  'Other',
];

const INCOME_CATEGORIES: ExpenseCategory[] = ['Part-time', 'Salary', 'Other'];

export function FinanceView({ settings }: FinanceViewProps) {
  const today = getTodayDateString(settings.timezone);
  const currentMonth = getCurrentMonthPrefix(settings.timezone);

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

  // Budget modal state
  const [budgetDialogOpen, setBudgetDialogOpen] = React.useState(false);
  const [budgetError, setBudgetError] = React.useState<string | null>(null);

  const { data: allTransactions = [], isLoading: txLoading } = useLiveQuery<Transaction[]>(
    () => db.transactions.toArray(),
    []
  );
  const { data: monthBudgets = [] } = useLiveQuery<Budget[]>(
    () => db.budgets.where('month').equals(selectedMonth).toArray(),
    [selectedMonth]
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

  const watchedTxType = txForm.watch('type');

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

  // Monthly aggregates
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
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount),
    [expenseByCategory]
  );

  return (
    <div className="space-y-5">
      {/* Header & Month Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Finance &amp; Budgets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage income, expenses, and monthly category limits directly in {settings.currency}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value || currentMonth)}
            aria-label="Select month"
            className="w-40 min-h-[36px] text-xs font-mono-num"
          />
          <Button variant="outline" size="sm" onClick={() => openBudgetDialog()}>
            <Wallet className="h-3.5 w-3.5" />
            <span>Set Budget</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateTx}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Transaction</span>
          </Button>
        </div>
      </div>

      {/* Monthly 3-Card Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Income ({selectedMonth})
            </p>
            <p className="mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-emerald-600 dark:text-emerald-400 truncate">
              {formatCurrency(monthlyIncome, settings.currency)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Expenses ({selectedMonth})
            </p>
            <p className="mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 truncate">
              {formatCurrency(monthlyExpense, settings.currency)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Net Cashflow
            </p>
            <p
              className={cn(
                'mt-2 font-mono-num text-xl sm:text-2xl font-semibold truncate',
                netCashflow >= 0
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'text-red-600 dark:text-red-400'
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
            <CardTitle>Income vs. Expenses (6-Month Trend)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sixMonthChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis
                    width={56}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickFormatter={(val) => formatCompactNumber(Number(val))}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#12151c',
                      border: '1px solid #232836',
                      borderRadius: '10px',
                      color: '#f1f5f9',
                      fontSize: '12px',
                    }}
                    formatter={(val) => formatCurrency(Number(val ?? 0), settings.currency)}
                  />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#6366f1" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle>Spending by Category ({selectedMonth})</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryChartData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                No expenses recorded for {selectedMonth}.
              </div>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      tickFormatter={(val) => formatCompactNumber(Number(val))}
                    />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={90}
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#12151c',
                        border: '1px solid #232836',
                        borderRadius: '10px',
                        color: '#f1f5f9',
                        fontSize: '12px',
                      }}
                      formatter={(val) => formatCurrency(Number(val ?? 0), settings.currency)}
                    />
                    <Bar dataKey="amount" name="Spent" fill="#6366f1" radius={[0, 5, 5, 0]} />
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
            <CardTitle>Transactions ({filteredTransactions.length})</CardTitle>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#0e1117]">
              {(['all', 'expense', 'income'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer capitalize',
                    typeFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a1f2b] dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search descriptions..."
                  aria-label="Search transactions"
                  className="pl-9"
                />
              </div>

              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                {[...EXPENSE_CATEGORIES, 'Part-time', 'Salary'].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </div>

            {txLoading ? (
              <div className="space-y-2.5 py-2">
                <div className="h-12 rounded-xl bg-slate-100 dark:bg-[#181c26] animate-pulse" />
                <div className="h-12 rounded-xl bg-slate-100 dark:bg-[#181c26] animate-pulse" />
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No transactions found for {selectedMonth}.
                </p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={openCreateTx}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add First Transaction</span>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                {filteredTransactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {tx.description}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {tx.category} · {formatShortDate(tx.date, settings.dateFormat)} ·{' '}
                        {tx.type === 'income' ? 'Income' : 'Expense'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={cn(
                          'font-mono-num text-sm font-semibold whitespace-nowrap mr-1',
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-slate-100'
                        )}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, settings.currency)}
                      </span>

                      <button
                        type="button"
                        onClick={() => openEditTx(tx)}
                        aria-label={`Edit ${tx.description}`}
                        title="Edit transaction"
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#1b202b] dark:hover:text-slate-100 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingTx(tx)}
                        aria-label={`Delete ${tx.description}`}
                        title="Delete transaction"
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
            <CardTitle>Monthly Budgets &amp; Breakdown</CardTitle>
            <button
              type="button"
              onClick={() => openBudgetDialog()}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer"
            >
              + Budget
            </button>
          </CardHeader>
          <CardContent>
            {budgetRows.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No category spending or budgets yet for {selectedMonth}.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={() => openBudgetDialog()}
                >
                  Set Category Budget
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                {budgetRows.map((row) => {
                  const hasLimit = row.limit > 0;
                  const isOver = hasLimit && row.spent > row.limit;
                  const isNear = hasLimit && !isOver && row.pct >= 80;

                  return (
                    <li key={row.category} className="py-3 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {row.category}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatCurrency(row.spent, settings.currency)}
                            {hasLimit
                              ? ` of ${formatCurrency(row.limit, settings.currency)} · ${
                                  isOver ? 'Over budget' : isNear ? 'Near limit' : 'On track'
                                }`
                              : ' spent · No budget set'}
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
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1b202b] cursor-pointer"
                          >
                            {hasLimit ? 'Edit' : 'Set limit'}
                          </button>
                          {row.budget ? (
                            <button
                              type="button"
                              onClick={() => setDeletingBudget(row.budget!)}
                              aria-label={`Remove ${row.category} budget`}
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
                              ? 'bg-red-600 dark:bg-red-500'
                              : isNear
                                ? 'bg-amber-500 dark:bg-amber-400'
                                : 'bg-emerald-600 dark:bg-emerald-500'
                          }
                          label={`${row.category} budget usage`}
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

      {/* Add / Edit Transaction Dialog */}
      <Dialog
        open={txDialogOpen}
        onClose={() => setTxDialogOpen(false)}
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
        description="Saved directly in your local IndexedDB ledger"
      >
        <form onSubmit={handleSaveTx} className="space-y-3.5">
          {txError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {txError}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fin-tx-type">Type</Label>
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
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="fin-tx-amount">Amount ({settings.currency})</Label>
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="fin-tx-category">Category</Label>
              <Select id="fin-tx-category" {...txForm.register('category')}>
                {(watchedTxType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  )
                )}
              </Select>
            </div>

            <div>
              <Label htmlFor="fin-tx-date">Date</Label>
              <Input id="fin-tx-date" type="date" {...txForm.register('date')} />
            </div>
          </div>

          <div>
            <Label htmlFor="fin-tx-desc">Description</Label>
            <Input
              id="fin-tx-desc"
              placeholder="e.g., Campus lunch / Part-time shift pay"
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
              Cancel
            </Button>
            <Button type="submit" disabled={txForm.formState.isSubmitting}>
              {editingTx ? 'Save Changes' : 'Add Transaction'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Set / Edit Monthly Budget Dialog */}
      <Dialog
        open={budgetDialogOpen}
        onClose={() => setBudgetDialogOpen(false)}
        title={`Monthly Budget (${selectedMonth})`}
        description="Set a monthly spending limit for a category"
      >
        <form onSubmit={handleSaveBudget} className="space-y-3.5">
          {budgetError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {budgetError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="fin-budget-category">Expense Category</Label>
            <Select id="fin-budget-category" {...budgetForm.register('category')}>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="fin-budget-limit">Monthly Limit ({settings.currency})</Label>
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
              Cancel
            </Button>
            <Button type="submit" disabled={budgetForm.formState.isSubmitting}>
              Save Budget
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Delete Transaction Dialog */}
      <Dialog
        open={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        title="Delete transaction?"
        description={
          deletingTx
            ? `Remove "${deletingTx.description}" (${formatCurrency(deletingTx.amount, settings.currency)}) from ${deletingTx.date}?`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingTx(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDeleteTx()}>
            Delete
          </Button>
        </div>
      </Dialog>

      {/* Confirm Delete Budget Dialog */}
      <Dialog
        open={!!deletingBudget}
        onClose={() => setDeletingBudget(null)}
        title="Delete category budget?"
        description={
          deletingBudget
            ? `Remove the ${deletingBudget.category} limit (${formatCurrency(deletingBudget.limitAmount, settings.currency)}) for ${deletingBudget.month}? Your transactions will be kept.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingBudget(null)}>
            Cancel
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
            Delete Budget
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
