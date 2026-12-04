import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileText, Folder, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useDialog } from '@/contexts/DialogContext';
import { Button, Input } from '@/components/ui';
import { categoryNameLimit, documentTitleLimit } from '../../../../shared/types/documentCategories';
import DocumentPreview from './DocumentPreview';

type StudentFile = { _id: string; name: string; title?: string; size: number; category?: string; createdAt: string };
type PendingFile = { file: File; title: string; id: string };

export default function DocumentsPage() {
  const { user } = useAuth();
  const { showConfirm } = useDialog();
  const queries = useQueryClient();
  const key = ['documents', user?._id || user?.id];
  const picker = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [composer, setComposer] = useState(false);
  const [category, setCategory] = useState('');
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [viewId, setViewId] = useState('');
  const [editing, setEditing] = useState<{id:string; title:string; category:string} | null>(null);
  const files = useQuery<StudentFile[]>({ queryKey: key, queryFn: async () => (await api.get('/documents')).data });
  const groups = new Map<string, StudentFile[]>();
  for (const doc of files.data ?? []) {
    const folder = doc.category || 'Other';
    if (!groups.has(folder)) groups.set(folder, []);
    groups.get(folder)!.push(doc);
  }
  const folders = [...groups.keys()].sort((a,b)=>a.localeCompare(b));
  const current = selected && groups.has(selected) ? selected : folders[0];
  const contents = groups.get(current) ?? [];
  const matches = contents.filter(doc => [doc.title, doc.name].some(label => label?.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())));
  const viewing = contents.find(doc => doc._id === viewId);

  function openFolder(name: string) {
    setSelected(name); setViewId(''); setEditing(null); setSearch('');
  }
  function cacheDocument(doc: StudentFile) {
    queries.setQueryData<StudentFile[]>(key, old => [doc, ...(old ?? []).filter(item => item._id !== doc._id)]);
  }
  function chooseFiles(list: File[]) {
    const additions: PendingFile[] = [];
    for (const file of list) {
      if (!file.size || file.size > 15 * 1024 * 1024) toast.error(file.name + ' must be non-empty and 15 MB or smaller.');
      else additions.push({ file, id: crypto.randomUUID(), title: file.name });
    }
    setPending(items => [...items, ...additions]);
  }
  async function upload() {
    const destination = category.trim();
    if (!destination || !pending.length || busy) return;
    setBusy(true);
    let last: StudentFile | undefined;
    let succeeded = 0;
    try {
      for (const item of pending) {
        const form = new FormData();
        form.append('category', destination);
        form.append('name', item.file.name);
        form.append('title', item.title.trim());
        form.append('file', item.file);
        try {
          const doc: StudentFile = (await api.post('/documents', form, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
          cacheDocument(doc);
          last = doc;
          succeeded++;
          setPending(items => items.filter(other => other.id !== item.id));
        } catch { toast.error('Could not save ' + item.file.name + '. Please retry.'); }
      }
      if (last) {
        openFolder(destination); setViewId(last._id);
        toast.success('Saved to ' + destination);
      }
      if (succeeded === pending.length) setComposer(false);
    } finally { setBusy(false); }
  }
  async function saveDetails(doc: StudentFile) {
    if (!editing || busy) return;
    setBusy(true);
    try {
      const { data } = await api.patch('/documents/' + doc._id, { title: editing.title.trim(), category: editing.category.trim() });
      cacheDocument({ ...doc, ...data });
      openFolder(data.category); setViewId(doc._id);
    } catch { toast.error('Could not save document details.'); }
    finally { setBusy(false); }
  }
  async function download(doc: StudentFile) {
    try {
      const blob = await api.get<Blob, Blob>('/documents/' + doc._id + '/download', { responseType: 'blob' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = doc.name;
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { toast.error('Could not download ' + doc.name); }
  }
  async function remove(doc: StudentFile) {
    if (!await showConfirm({ title: 'Delete document?', message: doc.title || doc.name, confirmText: 'Delete', variant: 'danger' })) return;
    try {
      await api.delete('/documents/' + doc._id);
      await queries.invalidateQueries({ queryKey: key });
    } catch { toast.error('Could not delete document.'); }
  }

  return <section className="desk-page mx-auto w-full max-w-6xl space-y-5 p-4 md:p-8">
    <header className="desk-heading flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-3xl font-bold">My documents</h1>
        <p className="mt-1 text-sm text-muted-foreground">{files.data?.length ?? 0} documents · {folders.length} categories</p></div>
      <Button onClick={()=>{ if (!composer) setCategory(current || ''); setComposer(true); }}><Plus size={16}/> Add documents</Button>
    </header>
    <datalist id="student-folders">{folders.map(name=><option key={name} value={name}/>)}</datalist>
    {composer && <form className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm" onSubmit={e=>{e.preventDefault();void upload();}}>
      <div className="flex justify-between"><h2 className="font-semibold">Add documents</h2>
        <button type="button" aria-label="Close upload form" disabled={busy} onClick={()=>{setComposer(false);setPending([]);}}><X size={18}/></button></div>
      <label className="block text-sm font-medium">Category name<Input list="student-folders" placeholder="Type or choose a category" required maxLength={categoryNameLimit} disabled={busy} value={category} onChange={e=>setCategory(e.target.value)}/></label>
      <input type="file" multiple hidden ref={picker} onChange={e=>{chooseFiles(Array.from(e.target.files || []));e.target.value='';}}/>
      <button type="button" disabled={busy} onClick={()=>picker.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-primary"><Upload size={18}/> Choose files <span className="text-xs text-muted-foreground">15 MB each</span></button>
      {pending.map(item=><div key={item.id} className="flex items-center gap-2"><label className="min-w-0 flex-1 text-sm">Document name<Input value={item.title} maxLength={documentTitleLimit} required disabled={busy} onChange={e=>setPending(items=>items.map(row=>row.id===item.id ? {...row,title:e.target.value} : row))}/><small className="break-all text-muted-foreground">{item.file.name}</small></label>
        <button type="button" aria-label={'Remove '+item.file.name} disabled={busy} onClick={()=>setPending(items=>items.filter(row=>row.id!==item.id))}><X size={16}/></button></div>)}
      <Button type="submit" disabled={busy || !pending.length || !category.trim() || pending.some(item=>!item.title.trim())}>{busy?'Saving…':'Save documents'}</Button>
    </form>}
    {files.isLoading ? <p role="status">Loading documents…</p> : files.isError ? <Button onClick={()=>files.refetch()}>Retry loading documents</Button> :
      !folders.length ? <div className="rounded-2xl border border-dashed border-border p-8 text-center"><Folder className="mx-auto mb-3 text-primary"/><h2 className="font-semibold">Your document library is empty</h2><p className="mt-1 text-sm text-muted-foreground">Add a file and give its category a name to start your first section.</p></div> :
      <div className="grid items-start gap-4 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Document categories" className="rounded-2xl border border-border bg-card p-3">
          <h2 className="px-2 py-2 text-sm font-semibold">Categories</h2>
          {folders.map(name=><button key={name} aria-current={current===name?'true':undefined} onClick={()=>openFolder(name)} className={'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm '+(current===name?'bg-primary/10 font-semibold text-primary':'hover:bg-muted')}>
            <Folder size={17} className="shrink-0"/><span className="min-w-0 flex-1 break-words">{name}</span><span className="text-xs">{groups.get(name)?.length}</span></button>)}
        </nav>
        <section className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 md:p-5">
          <h2 className="break-words text-xl font-semibold">{current}</h2>
          <Input aria-label="Search this category" placeholder="Search this category" value={search} onChange={e=>setSearch(e.target.value)}/>
          <ul className="divide-y divide-border">{matches.map(doc=><li key={doc._id} className="flex items-center gap-3 py-3">
            <FileText className="shrink-0 text-primary" size={20}/>
            <button className="min-w-0 flex-1 text-left" onClick={()=>{setViewId(doc._id);setEditing(null);}}><span className="block break-all font-medium">{doc.title || doc.name}</span><small className="break-all text-muted-foreground">{doc.name} · {Math.ceil(doc.size/1024)} KB</small></button>
            <Button size="sm" variant="ghost" aria-label={'Download '+(doc.title || doc.name)} onClick={()=>download(doc)}><Download size={16}/></Button>
            <Button size="sm" variant="ghost" aria-label={'Delete '+(doc.title || doc.name)} onClick={()=>remove(doc)}><Trash2 size={16}/></Button>
          </li>)}</ul>
          {!matches.length && <p className="text-sm text-muted-foreground">No matching documents in this category.</p>}
          {viewing && <section aria-label="Document preview" className="space-y-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-2"><h3 className="mr-auto break-all font-semibold">{viewing.title || viewing.name}</h3>
              <Button size="sm" variant="outline" onClick={()=>setEditing({id:viewing._id,title:viewing.title || viewing.name,category:current})}><Pencil size={14}/> Edit details</Button>
              <Button size="sm" variant="ghost" onClick={()=>{setEditing(null);setViewId('');}}>Close preview</Button></div>
            {editing?.id===viewing._id && <form className="space-y-2 rounded-lg bg-muted/50 p-3" onSubmit={e=>{e.preventDefault();void saveDetails(viewing);}}>
              <label className="block text-sm">Document name<Input required maxLength={documentTitleLimit} value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label>
              <label className="block text-sm">Category name<Input required list="student-folders" maxLength={categoryNameLimit} value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}/></label>
              <Button size="sm" type="submit" disabled={busy || !editing.title.trim() || !editing.category.trim()}>Save changes</Button></form>}
            <DocumentPreview key={viewing._id} id={viewing._id} name={viewing.name}/>
          </section>}
        </section>
      </div>}
  </section>;
}
