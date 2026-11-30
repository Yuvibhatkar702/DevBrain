import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pin, Trash2 } from 'lucide-react';
import { Button, Card } from '@/components/ui';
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
  const [page, setPage] = useState<'write'|'recall'>('write');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [deleting, setDeleting] = useState(false);
  const noteId = useRef(id);
  const latest = useRef(blank);
  const persisted = useRef(blank);
  const queue = useRef(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  const removing = useRef(false);

  function save() {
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
  }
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
  }, [id]);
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
  const card = draft.flashcards[index];
  return <section className="paper-editor space-y-5 min-h-full">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <Link to="/notes" className="inline-flex gap-2 items-center text-primary"><ArrowLeft size={16}/>Notebooks</Link>
      <div className="flex items-center gap-1"><span className="text-xs text-muted-foreground" role="status">{status}</span>
        <Button size="sm" variant="ghost" aria-label="Pin note" aria-pressed={draft.isPinned} onClick={()=>change({isPinned:!draft.isPinned})}><Pin size={16} fill={draft.isPinned ? 'currentColor':'none'}/></Button>
        {noteId.current && <Button size="sm" variant="ghost" aria-label="Delete note" disabled={deleting} onClick={remove}><Trash2 size={16}/></Button>}
        <Button size="sm" disabled={deleting || persisted.current === latest.current} onClick={save}>Save</Button></div>
    </header>
    <input className="w-full text-4xl font-serif bg-transparent" aria-label="Note title" placeholder="Untitled note" value={draft.title} onChange={e=>change({title:e.target.value})}/>
    <input className="study-input" aria-label="Tags" placeholder="Tags, separated by commas" value={draft.tags} onChange={e=>change({tags:e.target.value})}/>
    <div className="flex gap-2 border-b border-border pb-3"><Button size="sm" variant={page==='write'?'primary':'ghost'} onClick={()=>setPage('write')}>Write</Button><Button size="sm" variant={page==='recall'?'primary':'ghost'} onClick={()=>setPage('recall')}>Recall cards ({draft.flashcards.length})</Button></div>
    {page === 'write' ? <textarea className="w-full min-h-72" aria-label="Note content" placeholder="Write a definition, work through a problem, or summarize a lecture…" value={draft.content} onChange={e=>change({content:e.target.value})}/> :
      <div className="space-y-4">{card && <Card className="p-6 space-y-3"><p className="text-sm text-muted-foreground">Card {index+1} of {draft.flashcards.length}</p><h2 className="text-xl">{card.front}</h2>{flipped && <p>{card.back}</p>}
        <div className="flex flex-wrap gap-2"><Button size="sm" onClick={()=>setFlipped(!flipped)}>{flipped ? 'Hide answer':'Reveal answer'}</Button><Button size="sm" variant="outline" onClick={()=>{setIndex((index+1)%draft.flashcards.length);setFlipped(false);}}>Next card</Button>
        <Button size="sm" variant="ghost" onClick={()=>{change({flashcards:draft.flashcards.filter((_,i)=>i!==index)});setIndex(0);setFlipped(false);}}>Remove card</Button></div></Card>}
      <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(!front.trim()||!back.trim())return;change({flashcards:[...draft.flashcards,{front:front.trim(),back:back.trim()}]});setIndex(draft.flashcards.length);setFlipped(false);setFront('');setBack('');}}>
        <h2>Add a recall card</h2><label className="block">Question<input className="study-input" value={front} onChange={e=>setFront(e.target.value)} required /></label>
        <label className="block">Answer<input className="study-input" value={back} onChange={e=>setBack(e.target.value)} required /></label><Button type="submit">Add card</Button>
      </form></div>}
  </section>;
}
