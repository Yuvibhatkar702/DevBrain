import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pin, Clock, Tag } from 'lucide-react';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import { Link } from 'react-router';

export default function NotesPage() {
  const [search, setSearch] = useState('');

  const notes = [
    { id: '1', title: 'React Hooks Deep Dive', preview: 'Understanding the dependency array...', tags: ['react', 'hooks'], isPinned: true, lastUpdated: '2 hours ago' },
    { id: '2', title: 'System Design Basics', preview: 'CAP theorem and its implications...', tags: ['system-design', 'architecture'], isPinned: true, lastUpdated: '1 day ago' },
    { id: '3', title: 'Docker Commands', preview: 'docker ps, docker-compose up -d...', tags: ['docker', 'devops'], isPinned: false, lastUpdated: '3 days ago' },
  ];

  const pinnedNotes = notes.filter(n => n.isPinned);
  const otherNotes = notes.filter(n => !n.isPinned);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
        <Link to="/notes/new"><Button><Plus className="mr-2 h-4 w-4" /> New Note</Button></Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-10" placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {pinnedNotes.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Pin className="h-4 w-4" /> PINNED
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {pinnedNotes.map(note => (
              <Card key={note.id} className="min-w-[300px] flex-shrink-0 cursor-pointer hover:border-primary/50">
                <CardContent className="p-4">
                  <Link to={`/notes/${note.id}`} className="block">
                    <h3 className="font-semibold mb-1">{note.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{note.preview}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {note.tags.map(tag => <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>)}
                      </div>
                      <span className="text-xs text-muted-foreground flex items-center"><Clock className="mr-1 h-3 w-3" /> {note.lastUpdated}</span>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          ALL NOTES
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {otherNotes.map(note => (
            <Card key={note.id} className="cursor-pointer hover:border-primary/50">
              <CardContent className="p-4">
                <Link to={`/notes/${note.id}`} className="block">
                  <h3 className="font-semibold mb-1">{note.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{note.preview}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 flex-wrap">
                      {note.tags.map(tag => <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>)}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{note.lastUpdated}</span>
                  </div>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </motion.div>
  );
}