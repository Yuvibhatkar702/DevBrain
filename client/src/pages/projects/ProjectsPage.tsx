import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderGit2, ExternalLink, Plus, ImageIcon } from 'lucide-react';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { Link } from 'react-router-dom';
import ProjectFormModal from './ProjectFormModal';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { SEO } from '@/components/SEO';

export default function ProjectsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: response, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/projects');
      return res.data;
    }
  });

  const projects = Array.isArray(response) ? response : (response?.data || []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-10 bg-muted rounded-xl w-48 animate-pulse mb-8" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <SEO title="Projects Portfolio" description="Manage and showcase your development projects, technical stacks, and GitHub repositories." />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Project</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project: any) => {
          const projectName = project.title || project.name || 'Project';
          const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(projectName + ' minimalist abstract technology dark theme software')}?width=640&height=360&nologo=true`;
          
          return (
            <Card key={project._id || project.id} className="overflow-hidden flex flex-col group border-border bg-card/40 hover:bg-card/80 transition-all duration-300">
              <div className="h-48 bg-muted relative overflow-hidden">
                <img 
                  src={imageUrl} 
                  alt={`YuviStack Developer Project: ${projectName}`} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                <div className="absolute top-3 right-3">
                  <Badge 
                    variant={project.status?.toLowerCase() === 'completed' ? 'success' : 'warning'} 
                    className="text-[10px] uppercase tracking-wider backdrop-blur-md bg-black/50 border-white/10"
                  >
                    {(project.status || 'Planned').replace('_', ' ')}
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-5 flex flex-col flex-1 relative z-10 -mt-6">
                <h3 className="font-bold text-xl mb-1.5 capitalize text-foreground line-clamp-1 drop-shadow-md">{projectName}</h3>
                <p className="text-sm text-muted-foreground mb-5 line-clamp-2 leading-relaxed flex-1">
                  {project.desc || project.description || 'No description provided.'}
                </p>
                
                {project.tech && project.tech.length > 0 && (
                  <div className="flex gap-1.5 mb-5 flex-wrap">
                    {project.tech.map((t: string) => (
                      <Badge key={t} variant="outline" className="text-[10px] bg-white/5 border-white/10 px-2 py-0.5">
                        {t}
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="flex gap-3 mt-auto pt-4 border-t border-border/50">
                  <a 
                    href={project.githubUrl || '#'} 
                    className="flex-1" 
                    target="_blank" 
                    rel="noreferrer" 
                    onClick={(e) => !project.githubUrl && e.preventDefault()}
                  >
                    <Button variant="secondary" className="w-full h-9 text-xs font-medium bg-white/5 hover:bg-white/10" disabled={!project.githubUrl}>
                      <FolderGit2 className="mr-2 h-3.5 w-3.5" /> Code
                    </Button>
                  </a>
                  <a 
                    href={project.liveUrl || '#'} 
                    className="flex-1" 
                    target="_blank" 
                    rel="noreferrer" 
                    onClick={(e) => !project.liveUrl && e.preventDefault()}
                  >
                    <Button variant="primary" className="w-full h-9 text-xs font-medium" disabled={!project.liveUrl}>
                      <ExternalLink className="mr-2 h-3.5 w-3.5" /> Live
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ProjectFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}