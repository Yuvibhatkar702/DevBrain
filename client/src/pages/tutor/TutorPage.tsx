import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { BookOpen, Save, Send } from 'lucide-react';
import { Button, Card, Select } from '@/components/ui';
import api from '@/lib/api';
import toast from 'react-hot-toast';

type Message = { role: 'ai' | 'user'; content: string };
type Note = { _id: string; title: string };
const prompts = ['Explain this concept with an example', 'Quiz me on what I remember', 'Help me plan my next study session'];

export default function TutorPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [noteId, setNoteId] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const { data: notes = [] } = useQuery<Note[]>({ queryKey: ['tutor-notes'], queryFn: async () => (await api.get('/notes')).data });
  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (!question.trim() || pending) return;
    const turn: Message = { role: 'user', content: question.trim() };
    setPending(true); setError('');
    try {
      const history = [...messages, turn].slice(-11).map(m => ({ ...m, content: m.content.slice(0, 12000) }));
      const res = await api.post('/ai/study-tutor', { messages: history, noteId: noteId || undefined });
      if (typeof res?.data?.reply !== 'string' || !res.data.reply.trim()) {
        throw new Error('DEVI returned no answer. Please retry.');
      }
      setMessages([...messages, turn, { role: 'ai', content: res.data.reply }]);
      setQuestion('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Please try again.'); }
    finally { setPending(false); }
  }
  async function save(index: number) {
    setSaving(true);
    try {
      await api.post('/notes', { title: messages[index-1].content.slice(0,120), content: messages[index].content, tags:['study-tutor'] });
      setSaved(previous => [...previous,index]); toast.success('Saved to notebooks.');
    } catch (err) { toast.error(String(err)); } finally { setSaving(false); }
  }
  return <section className="desk-page space-y-5">
    <header className="desk-heading"><h1>Study with DEVI</h1><p className="text-muted-foreground mt-2">Ask in your language. Bring a question from any subject or work from one of your notes.</p></header>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
    <Card className="p-5 sm:p-7 space-y-5">
      <div className="flex items-center gap-3"><img src="/devi-avatar.png" className="w-11 h-11 rounded-full" alt="" /><h2 className="text-lg">AI study tutor</h2></div>
      {messages.map((m,i) => <article key={i} className={m.role === 'ai' ? 'tutor-reply border-l-2 border-primary pl-4' : 'p-3 rounded-xl bg-muted'}>
        <strong className="text-sm">{m.role === 'ai' ? 'DEVI' : 'You'}</strong><ReactMarkdown>{m.content}</ReactMarkdown>
        {m.role === 'ai' && <Button variant="ghost" size="sm" disabled={saving || saved.includes(i)} onClick={() => save(i)}><Save size={15}/>{saved.includes(i) ? 'Saved to notebooks' : 'Save answer'}</Button>}
      </article>)}
      <form onSubmit={ask} className="space-y-3"><label htmlFor="tutor-question" className="font-semibold">Your question</label>
        <textarea id="tutor-question" className="study-input mt-2" rows={4} maxLength={6000} disabled={pending} placeholder="For example, why does a price ceiling sometimes cause shortages?" value={question} onChange={e=>{setQuestion(e.target.value);setError('');}}
          onKeyDown={e=>{
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }} />
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-800 dark:text-red-200">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!question.trim() || pending} isLoading={pending}><Send size={16}/>{pending ? 'Thinking…' : error ? 'Try again' : 'Ask DEVI'}</Button>
        <span className="text-xs text-muted-foreground" role="status">
          {pending ? 'Waiting for DEVI…' : error ? 'Your question is still here.' : 'Ctrl or ⌘ + Enter to send'}
        </span>
        </div>
      </form>
    </Card>
    <aside className="space-y-5"><Card className="p-5 space-y-3"><label htmlFor="source-note" className="flex gap-2 items-center font-semibold"><BookOpen size={16}/>Study material</label>
      <Select id="source-note" value={noteId} disabled={pending || saving} onChange={e=>{setNoteId(e.target.value);setMessages([]);setSaved([]);setError('');}}><option value="">General question</option>{notes.map(n=><option key={n._id} value={n._id}>{n.title}</option>)}</Select>
      <p className="text-sm text-muted-foreground">A selected note is shared with the AI when you send a question.</p></Card>
      <Card className="p-5 space-y-3"><h2>Start a question</h2>{prompts.map(p=><button key={p} disabled={pending} className="block text-left text-sm text-primary hover:underline" onClick={()=>{setError('');setQuestion(p + (noteId ? ' using my note.' : ': '));document.getElementById('tutor-question')?.focus();}}>{p}</button>)}</Card>
    </aside></div></section>;
}
