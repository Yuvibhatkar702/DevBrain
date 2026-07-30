import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderGit2, ExternalLink, Calendar, Plus, ImageIcon } from 'lucide-react';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { Link } from 'react-router';
import ProjectFormModal from './ProjectFormModal';

export default function ProjectsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const projects = [
    { id: '1', title: 'DevBrain PLMS', desc: 'A Personal Learning Management System', tech: ['React', 'TypeScript', 'Tailwind'], status: 'In Progress', github: '#', live: '#' },
    { id: '2', title: 'E-Commerce Store', desc: 'Full-stack store with Stripe payments', tech: ['Next.js', 'Prisma', 'Stripe'], status: 'Completed', github: '#', live: '#' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <Button onClick={() => setIsModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Project</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map(project => (
          <Card key={project.id} className="overflow-hidden flex flex-col group">
            <div className="h-40 bg-muted flex items-center justify-center relative overflow-hidden">
              <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
              <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100 flex items-center justify-center gap-2">
                <Link to={`/projects/${project.id}`}><Button variant="secondary" size="sm">View Details</Button></Link>
              </div>
            </div>
            <CardContent className="p-4 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg leading-tight line-clamp-1">{project.title}</h3>
                <Badge variant={project.status === 'Completed' ? 'success' : 'warning'} className="text-[10px]">{project.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{project.desc}</p>
              <div className="flex gap-1 mb-4 flex-wrap">
                {project.tech.map(t => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
              </div>
              <div className="flex gap-2">
                <a href={project.github} className="flex-1"><Button variant="outline" className="w-full text-xs" size="sm"><FolderGit2 className="mr-2 h-3 w-3" /> GitHub</Button></a>
                <a href={project.live} className="flex-1"><Button variant="outline" className="w-full text-xs" size="sm"><ExternalLink className="mr-2 h-3 w-3" /> Live</Button></a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ProjectFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}