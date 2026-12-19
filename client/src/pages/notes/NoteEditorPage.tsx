import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pin, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useDialog } from '@/contexts/DialogContext';

type Flashcard = { front: string; back: string };
type Draft = { title: string; content: string; tags: string; isPinned: boolean; flashcards: Flashcard[] };
const blank: Draft = { title: '', content: '', tags: '', isPinned: false, flashcards: [] };

export default function NoteEditorPage() {
  const { id } = useParams();
  return <Notebook key={id || 'new'} id={id} />;
}

function Notebook({ id }: { id?: string }) {
  const navigate = useNavigate();
  const queries = useQueryClient();
  const { showConfirm } = useDialog();
  const [draft, setDraft] = useState<Draft>(blank);
  const [loading, setLoading] = useState(!!id);
  const [status, setStatus] = useState(id ? 'Saved' : 'New note');
  const [deleting, setDeleting] = useState(false);
  const noteId = useRef(id);
  const latest = useRef(blank);
  const persisted = useRef(blank);
  const queue = useRef(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  const removing = useRef(false);

  const save = useCallback(() => {
    clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      const snapshot = latest.current;
      if (removing.current || snapshot === persisted.current) return;
      if (mounted.current) setStatus('Saving…');
      const data = { ...snapshot, title: snapshot.title.trim() || 'Untitled note', tags: snapshot.tags.split(',').map(t=>t.trim()).filter(Boolean) };
      if (noteId.current) await api.patch('/notes/' + noteId.current, data);
      else {
        const response = await api.post('/notes', data);
        noteId.current = response.data._id;
        if (mounted.current && location.pathname === '/notes/new') window.history.replaceState(window.history.state, '', '/notes/' + noteId.current);
      }
      persisted.current = snapshot;
      void queries.invalidateQueries({queryKey:['tutor-notes']});
      void queries.invalidateQueries({queryKey:['notes-for-rev']});
      if (mounted.current) setStatus(snapshot === latest.current ? 'Saved' : 'Unsaved changes');
    }).catch((error: unknown) => {
      if (mounted.current) setStatus('Unsaved · Select Save to retry');
      toast.error(error instanceof Error ? error.message : 'Could not save your note.', { id: 'note-save-error' });
    });
    return queue.current;
  }, [queries]);
  function change(update: Partial<Draft>) {
    latest.current = { ...latest.current, ...update };
    setDraft(latest.current); setStatus('Unsaved changes');
    clearTimeout(timer.current); timer.current = setTimeout(save, 800);
  }
  useEffect(() => {
    mounted.current = true;
    let active = true;
    if (id) api.get('/notes/' + id).then(({data}) => {
      if (!active) return;
      const loaded = { ...blank, title:data.title, content:data.content || '', tags:(data.tags || []).join(', '), isPinned:!!data.isPinned, flashcards:data.flashcards || [] };
      latest.current = persisted.current = loaded;
      setDraft(loaded); setLoading(false);
    }).catch(() => { if (active) { toast.error('Could not open note.'); navigate('/notes'); } });
    return () => { active = false; mounted.current = false; clearTimeout(timer.current); void save(); };
  }, [id, navigate, save]);
  async function remove() {
    if (!noteId.current) return;
    const confirmed = await showConfirm({
      title: 'Delete Note',
      message: 'Delete this note and its recall cards?',
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    removing.current = true; setDeleting(true); clearTimeout(timer.current); await queue.current;
    try { await api.delete('/notes/' + noteId.current); navigate('/notes'); }
    catch { removing.current = false; setDeleting(false); toast.error('Could not delete note.'); }
  }
  if (loading) return <p className="p-6">Opening notebook…</p>;
  return <section className="paper-editor mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-5 pt-8 pb-6 sm:px-8 sm:pt-10 sm:pb-8">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
      <Link to="/notes" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft size={15}/>Notebooks</Link>
      <div className="flex items-center gap-1.5"><span className="mr-1 text-xs text-muted-foreground" role="status">{status}</span>
        <Button size="sm" variant="ghost" aria-label="Pin note" aria-pressed={draft.isPinned} onClick={()=>change({isPinned:!draft.isPinned})}><Pin size={15} fill={draft.isPinned ? 'currentColor':'none'}/></Button>
        {noteId.current && <Button size="sm" variant="ghost" aria-label="Delete note" disabled={deleting} onClick={remove}><Trash2 size={15}/></Button>}
        <Button size="sm" disabled={deleting || persisted.current === latest.current} onClick={save}>Save</Button></div>
    </header>

    <input className="w-full border-none bg-transparent text-2xl font-semibold tracking-tight text-foreground placeholder:text-muted-foreground/50 focus:outline-none sm:text-3xl" aria-label="Note title" placeholder="Untitled note" value={draft.title} onChange={e=>change({title:e.target.value})}/>

    <textarea className="w-full flex-1 min-h-[calc(100dvh-16rem)] rounded-xl border border-border/80 shadow-xs resize-none" aria-label="Note content" placeholder="Write a definition, work through a problem, or summarize a lecture…" value={draft.content} onChange={e=>change({content:e.target.value})}/>
  </section>;
}
