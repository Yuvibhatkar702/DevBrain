import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FolderGit2, ExternalLink, Plus, Layers } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button, Badge } from '@/components/ui';
import ProjectFormModal from './ProjectFormModal';
import api from '../../lib/api';
import { SEO } from '@/components/SEO';

export default function ProjectsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const { data: response, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/projects');
      return res.data;
    },
  });

  const projects = Array.isArray(response) ? response : response?.data || [];

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
        <div className="h-10 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8"
    >
      <SEO
        title="Projects Portfolio"
        description="Manage and showcase your development projects, technical stacks, and GitHub repositories."
      />

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Projects</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Track milestones, tasks, and engineering progress across your builds
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-1.5 h-4 w-4" /> Add Project
        </Button>
      </header>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <Layers className="mx-auto mb-3 h-8 w-8 text-primary/80" />
          <h2 className="text-base font-semibold text-foreground">No projects yet</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Create your first project to track tasks, milestones, and timelines.
          </p>
          <Button size="sm" className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project: any) => {
            const projectId = project._id || project.id;
            const projectName = project.title || project.name || 'Project';
            const tasks = Array.isArray(project.tasks) ? project.tasks : [];
            const doneTasks = tasks.filter((t: any) => t.isCompleted).length;
            const pct =
              tasks.length > 0
                ? Math.round((doneTasks / tasks.length) * 100)
                : project.status?.toLowerCase() === 'completed'
                  ? 100
                  : 0;
            const statusLabel = (project.status || 'planning').replace('_', ' ');

            return (
              <div
                key={projectId}
                onClick={() => navigate(`/projects/${projectId}`)}
                className="group flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm">
                      {projectName.charAt(0).toUpperCase()}
                    </div>
                    <Badge
                      variant={
                        project.status?.toLowerCase() === 'completed' ? 'success' : 'warning'
                      }
                      className="capitalize"
                    >
                      {statusLabel}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="line-clamp-1 text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                      {projectName}
                    </h3>
                    <p className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-muted-foreground">
                      {project.desc || project.description || 'No description provided.'}
                    </p>
                  </div>

                  {Array.isArray(project.tech) && project.tech.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.slice(0, 4).map((t: string) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-3 border-t border-border/60 pt-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>
                        {tasks.length > 0
                          ? `${doneTasks} of ${tasks.length} tasks`
                          : 'Project progress'}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      to={`/projects/${projectId}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Open progress <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <div className="flex items-center gap-1">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="GitHub Repository"
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <FolderGit2 className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Live Site"
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProjectFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}
