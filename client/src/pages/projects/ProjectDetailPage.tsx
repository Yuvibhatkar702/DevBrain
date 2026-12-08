import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  FolderGit2,
  ListChecks,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useDialog } from '@/contexts/DialogContext';
import { Badge, Button, Input, Textarea } from '@/components/ui';

interface ProjectTask {
  _id?: string;
  title: string;
  stage?: string;
  startDate?: string;
  endDate?: string;
  effortHours?: number;
  isCompleted?: boolean;
}

interface ProjectMilestone {
  _id?: string;
  title: string;
  isCompleted?: boolean;
}

interface ProjectRecord {
  _id: string;
  name: string;
  description?: string;
  tech?: string[];
  status?: string;
  githubUrl?: string;
  liveUrl?: string;
  startDate?: string;
  targetEndDate?: string;
  createdAt?: string;
  tasks?: ProjectTask[];
  milestones?: ProjectMilestone[];
}

function CompletionRing({ percentage }: { percentage: number }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg className="h-9 w-9 -rotate-90" viewBox="0 0 38 38" aria-hidden="true">
        <circle
          cx="19"
          cy="19"
          r={radius}
          fill="none"
          strokeWidth="3.2"
          className="stroke-muted"
        />
        <circle
          cx="19"
          cy="19"
          r={radius}
          fill="none"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-300"
        />
      </svg>
      <div className="text-left">
        <p className="text-[11px] text-muted-foreground leading-tight">Avg Complete</p>
        <p className="text-sm font-semibold tabular-nums text-foreground leading-tight">
          {clamped}%
        </p>
      </div>
    </div>
  );
}

function MetricProgressRow({
  icon,
  title,
  subtitle,
  percentage,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  percentage: number;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));
  return (
    <div className="flex items-center gap-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
        {icon}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-xs font-semibold text-foreground">{title}</p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
            style={{ width: `${clamped}%` }}
          />
        </div>
        <p className="text-[11px] text-muted-foreground">{subtitle}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[11px] text-muted-foreground">Complete</p>
        <p className="text-xs font-semibold tabular-nums text-foreground">{clamped}%</p>
      </div>
    </div>
  );
}

function formatShortDate(value?: string): string {
  if (!value) return '—';
  try {
    return format(parseISO(value), 'd MMM, yyyy');
  } catch {
    return '—';
  }
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showConfirm } = useDialog();

  const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'tasks'>('progress');
  const [tasksExpanded, setTasksExpanded] = useState(true);
  const [milestonesExpanded, setMilestonesExpanded] = useState(false);

  const [addingTask, setAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskStage, setTaskStage] = useState('Development');
  const [taskStart, setTaskStart] = useState('');
  const [taskEnd, setTaskEnd] = useState('');
  const [taskHours, setTaskHours] = useState('');

  const [addingMilestone, setAddingMilestone] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState('');

  const [editingOverview, setEditingOverview] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState<{
    name: string;
    description: string;
    status: string;
    startDate: string;
    targetEndDate: string;
  } | null>(null);

  const { data: project, isLoading, isError, refetch } = useQuery<ProjectRecord>({
    queryKey: ['project', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res: any = await api.get(`/projects/${id}`);
      return res.data;
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: async (payload: Partial<ProjectRecord>) => {
      const res: any = await api.patch(`/projects/${id}`, payload);
      return res.data as ProjectRecord;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['project', id], updated);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err: any) => toast.error(err?.message || 'Failed to update project'),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: async () => api.delete(`/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
      navigate('/projects');
    },
    onError: (err: any) => toast.error(err?.message || 'Failed to delete project'),
  });

  const stats = useMemo(() => {
    const tasks = project?.tasks || [];
    const milestones = project?.milestones || [];

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.isCompleted).length;
    const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalHours = tasks.reduce((sum, t) => sum + (Number(t.effortHours) || 0), 0);
    const completedHours = tasks
      .filter((t) => t.isCompleted)
      .reduce((sum, t) => sum + (Number(t.effortHours) || 0), 0);
    const hoursPct =
      totalHours > 0 ? Math.round((completedHours / totalHours) * 100) : taskPct;

    const totalMilestones = milestones.length;
    const completedMilestones = milestones.filter((m) => m.isCompleted).length;
    const milestonePct =
      totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

    let timelinePct = 0;
    let timelineSubtitle = 'No project timeline dates set yet';
    if (project?.startDate && project?.targetEndDate) {
      try {
        const start = parseISO(project.startDate);
        const end = parseISO(project.targetEndDate);
        const now = new Date();
        const totalDays = Math.max(1, differenceInCalendarDays(end, start));
        const elapsedDays = Math.max(0, differenceInCalendarDays(now, start));
        const daysLeft = Math.max(0, differenceInCalendarDays(end, now));
        timelinePct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
        timelineSubtitle = `${daysLeft} days left out of ${totalDays} days`;
      } catch {
        timelineSubtitle = 'Invalid timeline dates';
      }
    } else if (project?.status?.toLowerCase() === 'completed') {
      timelinePct = 100;
      timelineSubtitle = 'Project marked as completed';
    }

    const avgComplete =
      totalTasks > 0
        ? Math.round((taskPct + hoursPct + (project?.startDate && project?.targetEndDate ? timelinePct : taskPct)) / 3)
        : project?.status?.toLowerCase() === 'completed'
          ? 100
          : 0;

    return {
      tasks,
      milestones,
      totalTasks,
      completedTasks,
      taskPct,
      totalHours,
      completedHours,
      hoursPct,
      totalMilestones,
      completedMilestones,
      milestonePct,
      timelinePct,
      timelineSubtitle,
      avgComplete,
    };
  }, [project]);

  const handleToggleTask = (idx: number) => {
    if (!project) return;
    const updatedTasks = [...(project.tasks || [])];
    updatedTasks[idx] = {
      ...updatedTasks[idx],
      isCompleted: !updatedTasks[idx].isCompleted,
    };
    updateProjectMutation.mutate({ tasks: updatedTasks });
  };

  const handleDeleteTask = (idx: number) => {
    if (!project) return;
    const updatedTasks = [...(project.tasks || [])];
    updatedTasks.splice(idx, 1);
    updateProjectMutation.mutate({ tasks: updatedTasks });
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !taskTitle.trim()) return;
    const updatedTasks: ProjectTask[] = [
      ...(project.tasks || []),
      {
        title: taskTitle.trim(),
        stage: taskStage.trim() || 'Development',
        startDate: taskStart || undefined,
        endDate: taskEnd || undefined,
        effortHours: taskHours ? Number(taskHours) : 0,
        isCompleted: false,
      },
    ];
    updateProjectMutation.mutate(
      { tasks: updatedTasks },
      {
        onSuccess: () => {
          setTaskTitle('');
          setTaskStart('');
          setTaskEnd('');
          setTaskHours('');
          setAddingTask(false);
          toast.success('Task added');
        },
      }
    );
  };

  const handleToggleMilestone = (idx: number) => {
    if (!project) return;
    const updatedMilestones = [...(project.milestones || [])];
    updatedMilestones[idx] = {
      ...updatedMilestones[idx],
      isCompleted: !updatedMilestones[idx].isCompleted,
    };
    updateProjectMutation.mutate({ milestones: updatedMilestones });
  };

  const handleDeleteMilestone = (idx: number) => {
    if (!project) return;
    const updatedMilestones = [...(project.milestones || [])];
    updatedMilestones.splice(idx, 1);
    updateProjectMutation.mutate({ milestones: updatedMilestones });
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !milestoneTitle.trim()) return;
    const updatedMilestones: ProjectMilestone[] = [
      ...(project.milestones || []),
      { title: milestoneTitle.trim(), isCompleted: false },
    ];
    updateProjectMutation.mutate(
      { milestones: updatedMilestones },
      {
        onSuccess: () => {
          setMilestoneTitle('');
          setAddingMilestone(false);
          toast.success('Milestone added');
        },
      }
    );
  };

  const handleDeleteProject = async () => {
    if (!project) return;
    const ok = await showConfirm({
      title: 'Delete Project?',
      message: `Are you sure you want to delete "${project.name}"? This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (ok) deleteProjectMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="mx-auto max-w-4xl p-6 text-center space-y-3">
        <p className="text-sm text-muted-foreground">Could not load this project.</p>
        <div className="flex justify-center gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
          <Button size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-8">
      {/* Header Row */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/projects"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Back to Projects"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {project.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              title="GitHub Repository"
            >
              <FolderGit2 className="h-4 w-4" />
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Live Site"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <button
            type="button"
            onClick={handleDeleteProject}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
            title="Delete Project"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Tabs Bar (OVERVIEW | PROGRESS | TASKS) */}
      <nav className="flex items-center gap-6 border-b border-border text-xs font-semibold tracking-wider uppercase">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'progress', label: 'Progress' },
            { id: 'tasks', label: 'Tasks' },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 pb-3 transition-colors cursor-pointer ${
                isActive
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Project Details</h2>
              <p className="text-xs text-muted-foreground">
                Status, description, technology stack, and target timeline
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (editingOverview) {
                  setEditingOverview(false);
                } else {
                  setOverviewDraft({
                    name: project.name,
                    description: project.description || '',
                    status: project.status || 'planning',
                    startDate: project.startDate ? project.startDate.slice(0, 10) : '',
                    targetEndDate: project.targetEndDate ? project.targetEndDate.slice(0, 10) : '',
                  });
                  setEditingOverview(true);
                }
              }}
            >
              {editingOverview ? 'Cancel' : 'Edit Overview'}
            </Button>
          </div>

          {editingOverview && overviewDraft ? (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                updateProjectMutation.mutate(
                  {
                    name: overviewDraft.name.trim() || project.name,
                    description: overviewDraft.description.trim(),
                    status: overviewDraft.status,
                    startDate: overviewDraft.startDate || undefined,
                    targetEndDate: overviewDraft.targetEndDate || undefined,
                  },
                  {
                    onSuccess: () => {
                      setEditingOverview(false);
                      toast.success('Project details saved');
                    },
                  }
                );
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-medium">
                  <span>Project Name</span>
                  <Input
                    required
                    value={overviewDraft.name}
                    onChange={(e) =>
                      setOverviewDraft({ ...overviewDraft, name: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  <span>Status</span>
                  <select
                    value={overviewDraft.status}
                    onChange={(e) =>
                      setOverviewDraft({ ...overviewDraft, status: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="planning">Planning</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1 text-xs font-medium">
                <span>Description</span>
                <Textarea
                  value={overviewDraft.description}
                  onChange={(e) =>
                    setOverviewDraft({ ...overviewDraft, description: e.target.value })
                  }
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-medium">
                  <span>Start Date</span>
                  <Input
                    type="date"
                    value={overviewDraft.startDate}
                    onChange={(e) =>
                      setOverviewDraft({ ...overviewDraft, startDate: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  <span>Target End Date</span>
                  <Input
                    type="date"
                    value={overviewDraft.targetEndDate}
                    onChange={(e) =>
                      setOverviewDraft({ ...overviewDraft, targetEndDate: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={updateProjectMutation.isPending}>
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {project.description || 'No description added yet.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="capitalize">
                  {(project.status || 'planning').replace('_', ' ')}
                </Badge>
                {project.tech?.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))}
              </div>
              {(project.startDate || project.targetEndDate) && (
                <p className="text-xs text-muted-foreground">
                  Timeline: {formatShortDate(project.startDate)} →{' '}
                  {formatShortDate(project.targetEndDate)}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* PROGRESS SUMMARY CARD */}
      {activeTab === 'progress' && (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-border/60 pb-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-base">
                {project.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-foreground">
                  {project.name}
                </h2>
                <p className="truncate text-xs text-muted-foreground mt-0.5">
                  {project.tech && project.tech.length > 0
                    ? project.tech.join(' · ')
                    : project.description || 'Active project build'}
                </p>
              </div>
            </div>
            <CompletionRing percentage={stats.avgComplete} />
          </div>

          <div className="space-y-5">
            <MetricProgressRow
              icon={<ListChecks className="h-4 w-4" />}
              title="Project Completion"
              subtitle={`${stats.completedTasks} out of ${stats.totalTasks} task assignments are complete`}
              percentage={stats.taskPct}
            />
            <MetricProgressRow
              icon={<Clock className="h-4 w-4" />}
              title="Project Effort Budget"
              subtitle={
                stats.totalHours > 0
                  ? `${stats.completedHours} hours out of ${stats.totalHours} hours estimated is completed`
                  : 'Add effort hours to tasks to track time budget'
              }
              percentage={stats.hoursPct}
            />
            <MetricProgressRow
              icon={<Calendar className="h-4 w-4" />}
              title="Project Time Line"
              subtitle={stats.timelineSubtitle}
              percentage={stats.timelinePct}
            />
          </div>
        </div>
      )}

      {/* ALL TASKS COLLAPSIBLE CARD */}
      {(activeTab === 'progress' || activeTab === 'tasks') && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <button
              type="button"
              onClick={() => setTasksExpanded((v) => !v)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              {tasksExpanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">All Tasks</h3>
                <p className="text-xs text-muted-foreground">
                  {stats.completedTasks} task complete out of {stats.totalTasks}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setTasksExpanded(true);
                  setAddingTask((v) => !v);
                }}
              >
                {addingTask ? <X className="mr-1 h-3.5 w-3.5" /> : <Plus className="mr-1 h-3.5 w-3.5" />}
                {addingTask ? 'Close' : 'Add Task'}
              </Button>
              <CompletionRing percentage={stats.taskPct} />
            </div>
          </div>

          {tasksExpanded && (
            <div className="border-t border-border">
              {addingTask && (
                <form
                  onSubmit={handleAddTask}
                  className="grid gap-3 border-b border-border bg-muted/25 p-4 sm:grid-cols-6"
                >
                  <Input
                    required
                    placeholder="Task name..."
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="sm:col-span-2"
                  />
                  <Input
                    placeholder="Stage (e.g. Frontend)"
                    value={taskStage}
                    onChange={(e) => setTaskStage(e.target.value)}
                  />
                  <Input
                    type="date"
                    aria-label="Start date"
                    value={taskStart}
                    onChange={(e) => setTaskStart(e.target.value)}
                  />
                  <Input
                    type="date"
                    aria-label="End date"
                    value={taskEnd}
                    onChange={(e) => setTaskEnd(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min={0}
                      placeholder="Hrs"
                      value={taskHours}
                      onChange={(e) => setTaskHours(e.target.value)}
                    />
                    <Button type="submit" size="sm" disabled={updateProjectMutation.isPending}>
                      Add
                    </Button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/20 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="px-5 py-3">Task</th>
                      <th className="px-4 py-3">Stage</th>
                      <th className="px-4 py-3">Start Date</th>
                      <th className="px-4 py-3">Est End Date</th>
                      <th className="px-4 py-3">Effort Hours</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {stats.tasks.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-8 text-center text-xs text-muted-foreground"
                        >
                          No tasks added yet. Click <strong>Add Task</strong> to start tracking progress.
                        </td>
                      </tr>
                    ) : (
                      stats.tasks.map((task, idx) => (
                        <tr key={task._id || idx} className="hover:bg-muted/25 transition-colors">
                          <td className="px-5 py-3.5 text-sm font-medium text-foreground">
                            <span className={task.isCompleted ? 'line-through text-muted-foreground' : ''}>
                              {task.title}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-muted-foreground">
                            {task.stage || 'Development'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                            {formatShortDate(task.startDate)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                            {formatShortDate(task.endDate)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-foreground">
                            {task.effortHours ? `${task.effortHours} Hrs` : '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-2.5">
                              <span className="tabular-nums text-xs font-medium text-foreground">
                                {task.isCompleted ? '100%' : '0%'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleToggleTask(idx)}
                                aria-label={
                                  task.isCompleted ? 'Mark task incomplete' : 'Mark task complete'
                                }
                                className={`transition-colors cursor-pointer ${
                                  task.isCompleted
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-muted-foreground/50 hover:text-foreground'
                                }`}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(idx)}
                                aria-label="Delete task"
                                className="text-muted-foreground/50 hover:text-destructive cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MILESTONES COLLAPSIBLE CARD */}
      {activeTab === 'progress' && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <button
              type="button"
              onClick={() => setMilestonesExpanded((v) => !v)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              {milestonesExpanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Milestones</h3>
                <p className="text-xs text-muted-foreground">
                  {stats.completedMilestones} milestones complete out of {stats.totalMilestones}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setMilestonesExpanded(true);
                  setAddingMilestone((v) => !v);
                }}
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add Milestone
              </Button>
              <CompletionRing percentage={stats.milestonePct} />
            </div>
          </div>

          {milestonesExpanded && (
            <div className="border-t border-border p-4 space-y-3">
              {addingMilestone && (
                <form onSubmit={handleAddMilestone} className="flex gap-2">
                  <Input
                    required
                    placeholder="Milestone title (e.g. MVP Launch)..."
                    value={milestoneTitle}
                    onChange={(e) => setMilestoneTitle(e.target.value)}
                  />
                  <Button type="submit" size="sm" disabled={updateProjectMutation.isPending}>
                    Save
                  </Button>
                </form>
              )}

              {stats.milestones.length === 0 ? (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  No milestones added yet.
                </p>
              ) : (
                <div className="divide-y divide-border/70">
                  {stats.milestones.map((m, idx) => (
                    <div
                      key={m._id || idx}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleMilestone(idx)}
                        className="flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            m.isCompleted
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-muted-foreground/50'
                          }`}
                        />
                        <span
                          className={`text-sm ${
                            m.isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'
                          }`}
                        >
                          {m.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMilestone(idx)}
                        aria-label="Delete milestone"
                        className="text-muted-foreground/50 hover:text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
