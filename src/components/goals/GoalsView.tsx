import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, FolderKanban, Pencil, Pin, Plus, Target, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { CategorySelectField } from '@/src/components/shared/CategorySelectField';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { Progress } from '@/src/components/ui/Progress';
import {
  createGoal,
  createProject,
  db,
  deleteGoal,
  deleteProject,
  toggleGoalPin,
  toggleProjectMilestone,
  toggleProjectPin,
  updateGoal,
  updateProject,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import { cn, formatShortDate, generateId } from '@/src/lib/utils';
import {
  goalInputSchema,
  projectInputSchema,
  type GoalInput,
  type ProjectInput,
} from '@/src/lib/validation';
import type { AppSettings, Goal, Milestone, Project } from '@/src/types/models';

interface GoalsViewProps {
  settings: AppSettings;
}

export function GoalsView({ settings }: GoalsViewProps) {
  const t = getTranslations(settings.language);
  const { data: goals = [], isLoading: goalsLoading } = useLiveQuery<Goal[]>(
    () => db.goals.toArray(),
    []
  );
  const { data: projects = [], isLoading: projectsLoading } = useLiveQuery<Project[]>(
    () => db.projects.toArray(),
    []
  );

  const [goalStatusFilter, setGoalStatusFilter] = React.useState<'all' | Goal['status']>('all');
  const [projectStatusFilter, setProjectStatusFilter] = React.useState<'all' | Project['status']>('all');

  // Goal Dialog
  const [goalDialogOpen, setGoalDialogOpen] = React.useState(false);
  const [editingGoal, setEditingGoal] = React.useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = React.useState<Goal | null>(null);
  const [goalError, setGoalError] = React.useState<string | null>(null);

  // Project Dialog
  const [projectDialogOpen, setProjectDialogOpen] = React.useState(false);
  const [editingProject, setEditingProject] = React.useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = React.useState<Project | null>(null);
  const [projectError, setProjectError] = React.useState<string | null>(null);
  const [milestones, setMilestones] = React.useState<Milestone[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = React.useState('');

  const goalForm = useForm<GoalInput>({
    resolver: zodResolver(goalInputSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Career',
      targetDate: '',
      progress: 0,
      status: 'active',
    },
  });

  const projectForm = useForm<ProjectInput>({
    resolver: zodResolver(projectInputSchema),
    defaultValues: {
      title: '',
      description: '',
      goalId: '',
      status: 'active',
      targetDate: '',
      progress: 0,
    },
  });

  const openNewGoal = () => {
    setEditingGoal(null);
    setGoalError(null);
    goalForm.reset({
      title: '',
      description: '',
      category: 'Career',
      targetDate: '',
      progress: 0,
      status: 'active',
    });
    setGoalDialogOpen(true);
  };

  const openEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalError(null);
    goalForm.reset({
      title: goal.title,
      description: goal.description ?? '',
      category: goal.category,
      targetDate: goal.targetDate ?? '',
      progress: goal.progress,
      status: goal.status,
    });
    setGoalDialogOpen(true);
  };

  const handleSaveGoal = goalForm.handleSubmit(async (values) => {
    try {
      setGoalError(null);
      if (editingGoal) {
        await updateGoal(editingGoal.id, values);
      } else {
        await createGoal(values);
      }
      setGoalDialogOpen(false);
    } catch (err) {
      setGoalError(err instanceof Error ? err.message : 'Failed to save goal');
    }
  });

  const openNewProject = () => {
    setEditingProject(null);
    setProjectError(null);
    setMilestones([]);
    setNewMilestoneTitle('');
    projectForm.reset({
      title: '',
      description: '',
      goalId: '',
      status: 'active',
      targetDate: '',
      progress: 0,
    });
    setProjectDialogOpen(true);
  };

  const openEditProject = (proj: Project) => {
    setEditingProject(proj);
    setProjectError(null);
    setMilestones(proj.milestones ?? []);
    setNewMilestoneTitle('');
    projectForm.reset({
      title: proj.title,
      description: proj.description ?? '',
      goalId: proj.goalId ?? '',
      status: proj.status,
      targetDate: proj.targetDate ?? '',
      progress: proj.progress,
    });
    setProjectDialogOpen(true);
  };

  const handleAddMilestone = () => {
    const trimmed = newMilestoneTitle.trim();
    if (!trimmed) return;
    setMilestones((prev) => [
      ...prev,
      { id: generateId(), title: trimmed, completed: false },
    ]);
    setNewMilestoneTitle('');
  };

  const handleSaveProject = projectForm.handleSubmit(async (values) => {
    try {
      setProjectError(null);
      const payload: ProjectInput = { ...values, milestones };
      if (editingProject) {
        await updateProject(editingProject.id, payload);
      } else {
        await createProject(payload);
      }
      setProjectDialogOpen(false);
    } catch (err) {
      setProjectError(err instanceof Error ? err.message : 'Failed to save project');
    }
  });

  const goalMap = React.useMemo(() => {
    const m = new Map<string, Goal>();
    for (const g of goals) m.set(g.id, g);
    return m;
  }, [goals]);

  const filteredGoals = goals
    .filter((g) => goalStatusFilter === 'all' || g.status === goalStatusFilter)
    .slice()
    .sort((a, b) => {
      const aPinned = Boolean(a.pinned);
      const bPinned = Boolean(b.pinned);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (aPinned && bPinned && (a.pinnedAt ?? '') !== (b.pinnedAt ?? '')) {
        return (b.pinnedAt ?? '').localeCompare(a.pinnedAt ?? '');
      }
      return a.status.localeCompare(b.status);
    });

  const filteredProjects = projects
    .filter((p) => projectStatusFilter === 'all' || p.status === projectStatusFilter)
    .slice()
    .sort((a, b) => {
      const aPinned = Boolean(a.pinned);
      const bPinned = Boolean(b.pinned);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (aPinned && bPinned && (a.pinnedAt ?? '') !== (b.pinnedAt ?? '')) {
        return (b.pinnedAt ?? '').localeCompare(a.pinnedAt ?? '');
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.goals.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.goals.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={openNewGoal}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.goals.newGoal}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openNewProject}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.goals.newProject}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Long-Term Goals (5 cols) */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-slate-400" />
              <CardTitle>{t.goals.longTermGoals} ({filteredGoals.length})</CardTitle>
            </div>
            <Select
              value={goalStatusFilter}
              onChange={(e) => setGoalStatusFilter(e.target.value as 'all' | Goal['status'])}
              aria-label={t.goals.status}
              className="w-32 sm:w-28 min-h-[40px] sm:min-h-[32px] text-base sm:text-xs"
            >
              <option value="all">{t.common.all}</option>
              <option value="active">{t.goalStatuses.active}</option>
              <option value="completed">{t.goalStatuses.completed}</option>
              <option value="paused">{t.goalStatuses.paused}</option>
            </Select>
          </CardHeader>
          <CardContent>
            {goalsLoading ? (
              <div className="h-24 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
            ) : filteredGoals.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.goals.emptyGoals}
                </p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={openNewGoal}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.goals.addGoal}</span>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                {filteredGoals.map((goal) => {
                  const linkedCount = projects.filter((p) => p.goalId === goal.id).length;
                  return (
                    <li
                      key={goal.id}
                      className={cn(
                        'py-3.5 first:pt-1 last:pb-1 space-y-2',
                        goal.pinned &&
                          'border-l-2 border-l-amber-500 bg-amber-500/[0.06] dark:bg-amber-400/[0.07] rounded-xl px-2.5 -mx-1 my-1 first:pt-3 last:pb-3'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                            {goal.pinned ? (
                              <Pin
                                className="inline-block h-3.5 w-3.5 mr-1.5 -mt-0.5 text-amber-500 dark:text-amber-400 fill-current"
                                aria-hidden="true"
                              />
                            ) : null}
                            {goal.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {translateCategory(settings.language, goal.category)} · {t.goalStatuses[goal.status]}
                            {goal.targetDate
                              ? ` · ${t.goals.targetPrefix} ${formatShortDate(goal.targetDate, settings.dateFormat, settings.language)}`
                              : ''}
                            {linkedCount > 0 ? ` · ${linkedCount} ${t.goals.projectsSuffix}` : ''}
                          </p>
                          {goal.description ? (
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 break-words">
                              {goal.description}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void toggleGoalPin(goal.id)}
                            aria-label={`${goal.pinned ? t.common.unpin : t.common.pin} ${goal.title}`}
                            title={goal.pinned ? t.common.unpin : t.common.pin}
                            className={cn(
                              'min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg cursor-pointer transition-colors',
                              goal.pinned
                                ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 dark:text-amber-400'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100'
                            )}
                          >
                            <Pin className={cn('h-3.5 w-3.5', goal.pinned && 'fill-current')} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditGoal(goal)}
                            aria-label={`${t.common.edit} ${goal.title}`}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingGoal(goal)}
                            aria-label={`${t.common.delete} ${goal.title}`}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Progress
                          value={goal.progress}
                          barClassName={
                            goal.status === 'completed'
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-blue-600 dark:bg-blue-500'
                          }
                          className="flex-1"
                        />
                        <span className="font-mono-num text-xs font-medium text-slate-700 dark:text-slate-300 w-9 text-right">
                          {goal.progress}%
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Personal Projects & Interactive Milestones (7 cols) */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-slate-400" />
              <CardTitle>{t.goals.personalProjects} ({filteredProjects.length})</CardTitle>
            </div>
            <Select
              value={projectStatusFilter}
              onChange={(e) =>
                setProjectStatusFilter(e.target.value as 'all' | Project['status'])
              }
              aria-label={t.goals.status}
              className="w-36 sm:w-32 min-h-[40px] sm:min-h-[32px] text-base sm:text-xs"
            >
              <option value="all">{t.common.all}</option>
              <option value="planning">{t.projectStatuses.planning}</option>
              <option value="active">{t.projectStatuses.active}</option>
              <option value="on_hold">{t.projectStatuses.on_hold}</option>
              <option value="completed">{t.projectStatuses.completed}</option>
            </Select>
          </CardHeader>
          <CardContent>
            {projectsLoading ? (
              <div className="h-24 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
            ) : filteredProjects.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.goals.emptyProjects}
                </p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={openNewProject}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.goals.createProject}</span>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                {filteredProjects.map((proj) => {
                  const linkedGoal = proj.goalId ? goalMap.get(proj.goalId) : undefined;
                  const doneMilestones = proj.milestones.filter((m) => m.completed).length;

                  return (
                    <li
                      key={proj.id}
                      className={cn(
                        'py-4 first:pt-1 last:pb-1 space-y-3',
                        proj.pinned &&
                          'border-l-2 border-l-amber-500 bg-amber-500/[0.06] dark:bg-amber-400/[0.07] rounded-xl px-2.5 -mx-1 my-1 first:pt-3 last:pb-3'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                            {proj.pinned ? (
                              <Pin
                                className="inline-block h-3.5 w-3.5 mr-1.5 -mt-0.5 text-amber-500 dark:text-amber-400 fill-current"
                                aria-hidden="true"
                              />
                            ) : null}
                            {proj.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums break-words">
                            {t.projectStatuses[proj.status]}
                            {linkedGoal ? ` · ${t.goals.goalPrefix} ${linkedGoal.title}` : ''}
                            {proj.targetDate
                              ? ` · ${t.goals.duePrefix} ${formatShortDate(proj.targetDate, settings.dateFormat, settings.language)}`
                              : ''}
                            {proj.milestones.length > 0
                              ? ` · ${doneMilestones}/${proj.milestones.length} ${t.goals.milestonesSuffix}`
                              : ''}
                          </p>
                          {proj.description ? (
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 break-words">
                              {proj.description}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => void toggleProjectPin(proj.id)}
                            aria-label={`${proj.pinned ? t.common.unpin : t.common.pin} ${proj.title}`}
                            title={proj.pinned ? t.common.unpin : t.common.pin}
                            className={cn(
                              'min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg cursor-pointer transition-colors',
                              proj.pinned
                                ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 dark:text-amber-400'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100'
                            )}
                          >
                            <Pin className={cn('h-3.5 w-3.5', proj.pinned && 'fill-current')} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditProject(proj)}
                            aria-label={`${t.common.edit} ${proj.title}`}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProject(proj)}
                            aria-label={`${t.common.delete} ${proj.title}`}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Progress
                          value={proj.progress}
                          barClassName={
                            proj.status === 'completed'
                              ? 'bg-emerald-600 dark:bg-emerald-500'
                              : 'bg-blue-600 dark:bg-blue-500'
                          }
                          className="flex-1"
                        />
                        <span className="font-mono-num text-xs font-medium text-slate-700 dark:text-slate-300 w-9 text-right">
                          {proj.progress}%
                        </span>
                      </div>

                      {proj.milestones.length > 0 ? (
                        <ul className="space-y-1.5 pt-1">
                          {proj.milestones.map((m) => (
                            <li key={m.id}>
                              <button
                                type="button"
                                onClick={() => void toggleProjectMilestone(proj.id, m.id)}
                                className="flex items-center gap-2.5 text-left text-xs w-full py-1 cursor-pointer group"
                              >
                                <span
                                  className={cn(
                                    'h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors',
                                    m.completed
                                      ? 'border-emerald-600 bg-emerald-600 text-white'
                                      : 'border-slate-300 group-hover:border-blue-500 dark:border-slate-600'
                                  )}
                                >
                                  {m.completed ? <Check className="h-3 w-3" /> : null}
                                </span>
                                <span
                                  className={cn(
                                    'min-w-0 break-words [overflow-wrap:anywhere]',
                                    m.completed
                                      ? 'line-through text-slate-400 dark:text-slate-500'
                                      : 'text-slate-700 dark:text-slate-300'
                                  )}
                                >
                                  {m.title}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Goal Dialog */}
      <Dialog
        open={goalDialogOpen}
        onClose={() => setGoalDialogOpen(false)}
        title={editingGoal ? t.goals.editGoalTitle : t.goals.newGoalTitle}
      >
        <form onSubmit={handleSaveGoal} className="space-y-3.5">
          {goalError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {goalError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="goal-title">{t.goals.goalTitle}</Label>
            <Input
              id="goal-title"
              placeholder={t.goals.goalPlaceholder}
              {...goalForm.register('title')}
              autoFocus
            />
            {goalForm.formState.errors.title ? (
              <p className="mt-1 text-xs text-red-500">
                {goalForm.formState.errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CategorySelectField
              id="goal-category"
              label={t.goals.category}
              scope="goal"
              value={goalForm.watch('category')}
              onChange={(val) =>
                goalForm.setValue('category', val, { shouldDirty: true, shouldValidate: true })
              }
              language={settings.language}
              extraValues={editingGoal ? [editingGoal.category] : []}
            />
            <div>
              <Label htmlFor="goal-status">{t.goals.status}</Label>
              <Select id="goal-status" {...goalForm.register('status')}>
                <option value="active">{t.goalStatuses.active}</option>
                <option value="completed">{t.goalStatuses.completed}</option>
                <option value="paused">{t.goalStatuses.paused}</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="goal-target">{t.goals.targetDate}</Label>
              <Input id="goal-target" type="date" {...goalForm.register('targetDate')} />
            </div>
            <div>
              <Label htmlFor="goal-progress">{t.goals.progressLabel} ({goalForm.watch('progress')}%)</Label>
              <Input
                id="goal-progress"
                type="range"
                min={0}
                max={100}
                step={5}
                className="px-0"
                {...goalForm.register('progress', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="goal-desc">{t.goals.descOptional}</Label>
            <Textarea id="goal-desc" rows={2} {...goalForm.register('description')} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setGoalDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit">{editingGoal ? t.common.saveChanges : t.goals.createGoal}</Button>
          </div>
        </form>
      </Dialog>

      {/* Project Dialog */}
      <Dialog
        open={projectDialogOpen}
        onClose={() => setProjectDialogOpen(false)}
        title={editingProject ? t.goals.editProjectTitle : t.goals.newProjectTitle}
      >
        <form onSubmit={handleSaveProject} className="space-y-3.5">
          {projectError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {projectError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="proj-title">{t.goals.projectTitle}</Label>
            <Input
              id="proj-title"
              placeholder={t.goals.projectPlaceholder}
              {...projectForm.register('title')}
              autoFocus
            />
            {projectForm.formState.errors.title ? (
              <p className="mt-1 text-xs text-red-500">
                {projectForm.formState.errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="proj-status">{t.goals.status}</Label>
              <Select id="proj-status" {...projectForm.register('status')}>
                <option value="planning">{t.projectStatuses.planning}</option>
                <option value="active">{t.projectStatuses.active}</option>
                <option value="on_hold">{t.projectStatuses.on_hold}</option>
                <option value="completed">{t.projectStatuses.completed}</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="proj-goal">{t.goals.linkToGoal}</Label>
              <Select id="proj-goal" {...projectForm.register('goalId')}>
                <option value="">{t.goals.noLinkedGoal}</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="proj-target">{t.goals.targetDate}</Label>
              <Input id="proj-target" type="date" {...projectForm.register('targetDate')} />
            </div>
            {milestones.length === 0 ? (
              <div>
                <Label htmlFor="proj-progress">{t.goals.progressLabel} ({projectForm.watch('progress')}%)</Label>
                <Input
                  id="proj-progress"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  className="px-0"
                  {...projectForm.register('progress', { valueAsNumber: true })}
                />
              </div>
            ) : (
              <div className="flex items-end pb-2 text-xs text-slate-500 dark:text-slate-400">
                {t.goals.autoCalculated}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="proj-desc">{t.goals.descOptional}</Label>
            <Textarea id="proj-desc" rows={2} {...projectForm.register('description')} />
          </div>

          <div>
            <Label>{t.goals.milestonesLabel} ({milestones.length})</Label>
            <div className="flex items-center gap-2">
              <Input
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMilestone();
                  }
                }}
                placeholder={t.goals.addMilestonePlaceholder}
                aria-label={t.goals.addMilestonePlaceholder}
              />
              <Button variant="secondary" size="sm" onClick={handleAddMilestone}>
                <Plus className="h-3.5 w-3.5" />
                <span>{t.common.add}</span>
              </Button>
            </div>

            {milestones.length > 0 ? (
              <ul className="mt-2.5 divide-y divide-slate-200/70 dark:divide-white/[0.07] rounded-xl border border-slate-200/80 dark:border-white/[0.08] px-3">
                {milestones.map((m) => (
                  <li key={m.id} className="py-2 flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={m.completed}
                        onChange={() =>
                          setMilestones((prev) =>
                            prev.map((item) =>
                              item.id === m.id ? { ...item, completed: !item.completed } : item
                            )
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span
                        className={cn(
                          'text-xs truncate',
                          m.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 dark:text-slate-200'
                        )}
                      >
                        {m.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMilestones((prev) => prev.filter((item) => item.id !== m.id))
                      }
                      aria-label={t.common.delete}
                      className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setProjectDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit">
              {editingProject ? t.common.saveChanges : t.goals.createProject}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Confirmations */}
      <Dialog
        open={!!deletingGoal}
        onClose={() => setDeletingGoal(null)}
        title={t.goals.deleteGoalTitle}
        description={deletingGoal ? deletingGoal.title : undefined}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingGoal(null)}>
            {t.common.cancel}
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (deletingGoal) await deleteGoal(deletingGoal.id);
              setDeletingGoal(null);
            }}
          >
            {t.common.delete}
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={!!deletingProject}
        onClose={() => setDeletingProject(null)}
        title={t.goals.deleteProjectTitle}
        description={deletingProject ? deletingProject.title : undefined}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingProject(null)}>
            {t.common.cancel}
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (deletingProject) await deleteProject(deletingProject.id);
              setDeletingProject(null);
            }}
          >
            {t.common.delete}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
