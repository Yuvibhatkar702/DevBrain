import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pin, Clock, Tag } from 'lucide-react';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import { Link } from 'react-router';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { SEO } from '@/components/SEO';

export default function NotesPage() {
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setIsLoading(true);
      const res: any = await api.get('/notes');
      setNotes(res.data || []);
    } catch (err) {
      toast.error('Failed to load notes');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredNotes = notes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()));
  const pinnedNotes = filteredNotes.filter(n => n.isPinned);
  const otherNotes = filteredNotes.filter(n => !n.isPinned);

  const getPreview = (content: string) => {
    if (!content) return '';
    return content.substring(0, 100) + (content.length > 100 ? '...' : '');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="desk-page space-y-6 p-6">
      <SEO title="Notes" description="View and manage your personal notes and code snippets." />
      <div className="desk-heading flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
        <Link to="/notes/new"><Button><Plus className="mr-2 h-4 w-4" /> New Note</Button></Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-10" placeholder="Search notes..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><div className="w-8 h-8 border-4 border-foreground border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <>
          {pinnedNotes.length > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Pin className="h-4 w-4" /> PINNED
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4">
                {pinnedNotes.map(note => (
                  <Card key={note._id} className="min-w-[300px] flex-shrink-0 cursor-pointer hover:border-primary/50">
                    <CardContent className="p-4">
                      <Link to={`/notes/${note._id}`} className="block">
                        <h3 className="font-semibold mb-1">{note.title || 'Untitled'}</h3>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{getPreview(note.content)}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1">
                            {note.tags?.map((tag: string) => <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>)}
                          </div>
                          <span className="text-xs text-muted-foreground flex items-center"><Clock className="mr-1 h-3 w-3" /> {new Date(note.updatedAt).toLocaleDateString()}</span>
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
            {otherNotes.length === 0 && pinnedNotes.length === 0 ? (
              <p className="text-muted-foreground py-4">No notes found. Create your first note!</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {otherNotes.map(note => (
                  <Card key={note._id} className="cursor-pointer hover:border-primary/50">
                    <CardContent className="p-4">
                      <Link to={`/notes/${note._id}`} className="block">
                        <h3 className="font-semibold mb-1">{note.title || 'Untitled'}</h3>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{getPreview(note.content)}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1 flex-wrap">
                            {note.tags?.map((tag: string) => <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>)}
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{new Date(note.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}