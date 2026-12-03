import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft,  ExternalLink, Edit, Plus, FolderGit2 } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Button, Badge, Card, CardContent } from '@/components/ui';

export default function ProjectDetailPage() {
  const { id: _id } = useParams();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="desk-page space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/projects" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-3xl font-bold">YuviStack Platform</h1>
          <Badge variant="warning">In Progress</Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><FolderGit2 className="mr-2 h-4 w-4" /> Code</Button>
          <Button variant="outline" size="sm"><ExternalLink className="mr-2 h-4 w-4" /> Live Site</Button>
          <Button size="sm"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
        </div>
      </div>

      <div className="flex gap-2">
        {['React', 'TypeScript', 'Tailwind', 'Node.js', 'Express'].map(tech => (
          <Badge key={tech} variant="secondary">{tech}</Badge>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <p>A comprehensive personal learning management system to track DSA, interview prep, projects, and general learning progress. Built to help developers organize their learning journey.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Challenges</h3>
              <Button variant="ghost" size="sm"><Plus className="h-4 w-4" /></Button>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
              <li>Managing complex global state for various modules</li>
              <li>Implementing an efficient markdown editor with live preview</li>
            </ul>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Lessons Learned</h3>
              <Button variant="ghost" size="sm"><Plus className="h-4 w-4" /></Button>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
              <li>React Hook Form is amazing for complex form validations</li>
              <li>Zustand provides a simpler alternative to Redux for this scale</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}