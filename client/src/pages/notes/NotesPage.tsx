import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pin, Clock, FileText } from 'lucide-react';
import { Button, Card, CardContent, Badge, Input } from '@/components/ui';
import { Link } from 'react-router';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { SEO } from '@/components/SEO';

interface NoteItem {
  _id: string;
  title?: string;
  content?: string;
  tags?: string[];
  isPinned?: boolean;
  updatedAt: string;
}

function getPreview(content?: string): string {
  if (!content) return '';
  const trimmed = content.trim();
  return trimmed.length > 120 ? `${trimmed.slice(0, 120)}...` : trimmed;
}

function NoteCard({ note }: { note: NoteItem }) {
  const preview = getPreview(note.content);
  const tags = note.tags?.slice(0, 3) || [];

  return (
    <Card className="group h-full transition-colors hover:border-primary/50">
      <CardContent className="h-full p-4 sm:p-5">
        <Link to={`/notes/${note._id}`} className="flex h-full flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                {note.title?.trim() || 'Untitled note'}
              </h3>
              {note.isPinned && (
                <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              )}
            </div>
            <p className={`line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed ${preview ? 'text-muted-foreground' : 'italic text-muted-foreground/60'}`}>
              {preview || 'No content yet — click to start writing...'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
            <div className="flex min-w-0 flex-wrap gap-1">
              {tags.length > 0 ? (
                tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px]">
                    {tag}
                  </Badge>
                ))
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/70">
                  <FileText className="h-3 w-3" />
                  Note
                </span>
              )}
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
              <Clock className="h-3 w-3" />
              {new Date(note.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function NotesPage() {
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setIsLoading(true);
      const res: any = await api.get('/notes');
      setNotes(res.data || []);
    } catch {
      toast.error('Failed to load notes');
    } finally {
      setIsLoading(false);
    }
  };

  const query = search.toLowerCase();
  const filteredNotes = notes.filter(
    (n) =>
      (n.title || '').toLowerCase().includes(query) ||
      (n.content || '').toLowerCase().includes(query)
  );
  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);
  const otherNotes = filteredNotes.filter((n) => !n.isPinned);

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
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground">
                <Pin className="h-3.5 w-3.5" /> PINNED
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pinnedNotes.map((note) => (
                  <NoteCard key={note._id} note={note} />
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground">
              ALL NOTES
            </div>
            {otherNotes.length === 0 && pinnedNotes.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">No notes found. Create your first note!</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {otherNotes.map((note) => (
                  <NoteCard key={note._id} note={note} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}
