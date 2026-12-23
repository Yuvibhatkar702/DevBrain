import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, {deviceMode} from '@/lib/api';
import {useDeviceStatus} from '../../lib/deviceModel';
import { useAuth } from '@/contexts/AuthContext';
import { Answer, Dictate } from './Answer';
import { useStudy } from './useStudy';
import { review, weakTopics, type Review, type Score } from './learning';
import Room from './Room';
import './tutor.css';

type Passage = {number:number; content:string};
type Message = {role:'ai'|'user'; content:string; passages?:Passage[]; saved?:boolean};
type Conversation = {id:string; noteId:string; fileName:string; turns:Message[]};
type Question = {question:string; options:string[]; correctIndex:number; explanation:string};
type Practice = {topic:string; questions?:Question[]; branches?:{label:string;points:string[]}[]; passages:Passage[]};
const blank = (noteId='',fileName=''):Conversation=>({id:crypto.randomUUID(),noteId,fileName,turns:[]});
const primary = 'bg-primary text-primary-foreground rounded-xl px-4 py-2 font-semibold';
const chip = 'rounded-xl border px-3 py-2 text-sm hover:bg-muted';
const modes = ['Chat','Quiz','Mind map','Review','Room'] as const;
type Mode = typeof modes[number];
function Sources({items}:{items?:Passage[]}) {
  return items?.length ? <details className="my-3 rounded-xl border p-3 text-sm">
    <summary className="cursor-pointer">Reference passages · {items.length}</summary>
    {items.map(p=><p className="mt-3 break-words" key={p.number}>[{p.number}] {p.content}</p>)}
  </details> : null;
}
export default function TutorPage() {
  const {user} = useAuth();
  return <Workspace key={user?._id || user?.id}/>;
}
function Workspace() {
  const {user} = useAuth();
  const cache = useQueryClient();
  const location = useLocation();
  const [history,setHistory] = useStudy<Conversation[]>('history',[]);
  const [cards,setCards] = useStudy<Review[]>('reviews',[]);
  const [scores,setScores] = useStudy<Score[]>('scores',[]);
  const [chat,setChat] = useState(()=>blank());
  const [mode,setMode] = useState<Mode>('Chat');
  const [draft,setDraft] = useState<string>(location.state?.debug || '');
  const [file,setFile] = useState<File>();
  const [topic,setTopic] = useState('');
  const [practice,setPractice] = useState<Practice>();
  const [answers,setAnswers] = useState<number[]>([]);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState('');
  const [saving,setSaving] = useState(false);
  const [show,setShow] = useState(false);
  const [now,setNow] = useState(Date.now);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const notes = useQuery<{_id:string;title:string}[]>({queryKey:['tutor-notes',user?._id || user?.id],
    queryFn:async()=> (await api.get('/notes')).data});
  const deviceStatus = useDeviceStatus();
  const health = useQuery({enabled:!deviceMode,queryKey:['ai-health'],queryFn:async()=> (await api.get('/ai/health')).data,
    refetchInterval: 60000, retry:false});
  const status = health.data?.last;
  const weak = weakTopics(scores);
  const selected = notes.data?.find(n=>n._id===chat.noteId)?.title || file?.name;
  const due = cards.filter(c=>c.due<=now);
  const card = due[0];
  useEffect(()=>{
    const timer = setInterval(()=>setNow(Date.now()),30000);
    return ()=>{clearInterval(timer);window.speechSynthesis?.cancel()};
  },[]);
  useEffect(()=>{
    if(log.current) log.current.scrollTop = log.current.scrollHeight;
  },[chat.turns.length,pending,mode]);
  function remember(next:Conversation) {
    setChat(next);
    setHistory([next,...history.filter(item=>item.id!==next.id)].slice(0,15));
  }
  function open(next:Conversation,upload?:File) {
    window.speechSynthesis?.cancel();
    setChat(next); setFile(upload); setMode('Chat'); setPractice(undefined);
    setTopic(''); setDraft(''); setError('');
  }
  function attach(upload?:File) {
    if(!upload || pending || saving) return;
    if(upload.size>15*1024*1024 || !/\.(pdf|pptx|txt|csv|md)$/i.test(upload.name)){
      setError('Select a PDF, PPTX, TXT, CSV or Markdown file up to 15 MB.');return;
    }
    const restore = chat.fileName===upload.name && !file && confirm('Continue the saved conversation with this file? Cancel starts a fresh chat.');
    const current = mode;
    open(restore?chat:blank('',upload.name),upload);
    setDraft(draft);setMode(current);
  }
  function prompt(value:string) {
    setMode('Chat');setError('');setDraft(value.slice(0,6000));
    requestAnimationFrame(()=>input.current?.focus());
  }
  async function request(question?:string) {
    if(pending || saving) return;
    const title = topic.trim() || selected?.slice(0,180);
    if(!question && !title) {setError('Enter a topic or choose study material.');return}
    if(chat.fileName && !file) {setError('Reattach the original file to continue this conversation.');return}
    setPending(true); setError('');
    try {
      const turn:Message = {role:'user',content:question || ''};
      const body = new FormData();
      if(chat.noteId) body.set('noteId',chat.noteId);
      if(file) body.set('file',file);
      if(question) body.set('messages',JSON.stringify([...chat.turns,turn].slice(-7).map(({role,content})=>({role,content:content.slice(0,12000)}))));
      else {body.set('mode',mode==='Quiz'?'quiz':'map');body.set('topic',title!)}
      const {data} = await api.post(question?'/ai/study-tutor':'/ai/practice',body);
      if(question) {
        if(!data?.reply?.trim()) throw new Error('No answer received. Please retry.');
        const reply:Message = {role:'ai',content:data.reply,passages:data.passages};
        remember({...chat,turns:[...chat.turns,turn,reply].slice(-40)});
        setDraft('');
      } else {
        if(!(mode==='Quiz'?data?.questions?.length:data?.branches?.length)) throw new Error('Incomplete practice response.');
        setPractice({...data,topic:title});setAnswers([]);
      }
    } catch(e) {setError(e instanceof Error?e.message:'Please retry.')}
    finally {setPending(false);if(!deviceMode) void health.refetch()}
  }
  async function save(i:number) {
    setSaving(true);
    try {
      const content = chat.turns[i].content.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>');
      await api.post('/notes',{title:chat.turns[i-1].content.slice(0,120),content,tags:['study-tutor']});
      remember({...chat,turns:chat.turns.map((t,j)=>j===i?{...t,saved:true}:t)});
      void cache.invalidateQueries({queryKey:['tutor-notes']});
      void cache.invalidateQueries({queryKey:['notes']});toast.success('Saved to notebooks.');
    } catch(e) {toast.error(String(e))} finally {setSaving(false)}
  }
  function choose(option:number) {
    if(!practice?.questions) return;
    const next = [...answers,option];
    setAnswers(next);
    if(next.length!==practice.questions.length) return;
    const missed = practice.questions.filter((q,i)=>q.correctIndex!==next[i]);
    const percent = Math.round(100*(1-missed.length/next.length));
    setScores([{topic:practice.topic,kind:'Quiz',percent,at:Date.now(),detail:missed.map(q=>q.question).join(' · ')},...scores.slice(0,99)]);
    const fresh = practice.questions.map(q=>({topic:practice.topic,front:q.question,back:q.options[q.correctIndex]+' — '+q.explanation,
      level:0,due:Date.now()+(missed.includes(q)?0:86400000)}));
    setCards([...fresh,...cards.filter(c=>!fresh.some(f=>f.front===c.front))].slice(0,300));
    setNow(Date.now());setShow(false);
  }
  const current = practice?.questions?.[answers.length];
  const locked = pending || saving;
  return <section className="devi desk-page space-y-4">
    <header className="flex flex-wrap justify-between gap-3 items-center">
      <div className="flex items-center gap-3"><img src="/devi-avatar.png" alt="" className="w-11 h-11 rounded-full"/>
        <div><h1 className="text-xl font-semibold">Study with DEVI</h1>
        {deviceMode ? <p className="text-xs text-muted-foreground" role="status">{deviceStatus}</p> :
        <button className="text-xs text-muted-foreground" onClick={()=>health.refetch()} title="Refresh server-wide last request status">
          {health.error?'Status unavailable':health.data?.mode || 'Checking…'} · {status?status.status+' via '+status.via+' · '+new Date(status.at).toLocaleString():'No recent result'} ↻
        </button>}</div>
      </div>
      <button className={chip} disabled={locked} onClick={()=>open(blank())}>＋ New chat</button>
    </header>
    <nav className="flex gap-2 flex-wrap">{modes.map(m=><button key={m} className={mode===m?primary:chip} aria-pressed={m===mode} disabled={locked}
      onClick={()=>{window.speechSynthesis?.cancel();setMode(m);setError('');setShow(false);setNow(Date.now())}}>{m}{m==='Review'?' · '+due.length:''}</button>)}</nav>
    <div className="grid lg:grid-cols-[minmax(0,1fr)_17rem] gap-4 items-start">
      <div className="min-w-0 rounded-2xl bg-card border p-4 sm:p-5 space-y-4">
        <div hidden={mode!=='Room'}><Room active={mode==='Room'}/></div>
        {mode==='Chat' && <>
          <div ref={log} className="min-h-48 max-h-[48dvh] overflow-y-auto space-y-5 pr-1" role="log" aria-label="Conversation">
            {!chat.turns.length && <div className="py-6 space-y-4">
              <h2 className="text-xl font-semibold">What are you working on?</h2>
              <p className="text-sm text-muted-foreground">Ask in your language or select a note to study from. {deviceMode && 'Free browser AI uses an installed model or asks before downloading Qwen (512 MB plus runtime). Smaller models can make mistakes.'}</p>
              <div className="flex gap-2 flex-wrap">
                {['Explain with an example','Debug this code','Quiz me one question at a time','Make a 7-day roadmap'].map(p=>
                  <button disabled={locked} className={chip} key={p} onClick={()=>prompt(p+(selected?' using the selected source.':': '))}>{p}</button>)}
              </div>
            </div>}
            {chat.turns.map((m,i)=>m.role==='user'?<p key={i} className="ml-auto max-w-[90%] rounded-2xl bg-muted px-4 py-3 whitespace-pre-wrap break-words">{m.content}</p>:
              <article key={i}><strong className="text-primary">DEVI</strong><Answer text={m.content}/><Sources items={m.passages}/>
                <div className="flex flex-wrap gap-4 text-sm text-primary">
                  <button disabled={locked || m.saved} onClick={()=>save(i)}>{m.saved?'Saved':'Save answer'}</button>
                  {'speechSynthesis' in window && <><button onClick={()=>{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(m.content))}}>Listen</button>
                    <button onClick={()=>speechSynthesis.cancel()}>Stop audio</button></>}
                </div>
              </article>)}
          </div>
          <form className="rounded-2xl border bg-background p-3 space-y-2" onSubmit={e=>{e.preventDefault();if(draft.trim())void request(draft.trim())}}>
            <textarea ref={input} aria-label="Your question" className="w-full bg-transparent p-2 resize-y" rows={3} maxLength={6000}
              placeholder="Ask DEVI…  Ctrl or ⌘ + Enter to send" disabled={locked} value={draft}
              onChange={e=>{setDraft(e.target.value);setError('')}} onKeyDown={e=>{
                if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}
              }}/>
            <div className="flex flex-wrap justify-between items-center gap-3 text-sm">
              {!locked && <Dictate append={s=>setDraft(prev=>(prev+' '+s).trim().slice(0,6000))}/>}
              <button className={primary+' ml-auto'} disabled={locked || !draft.trim()}>{error?'Try again':'Ask DEVI ↑'}</button>
            </div>
          </form>
        </>}
        {(mode==='Quiz'||mode==='Mind map') && <>
          <form className="space-y-3" onSubmit={e=>{e.preventDefault();void request()}}>
            <label className="block text-sm">Topic or focus
              <input className="study-input mt-2" maxLength={180} value={topic} disabled={pending}
                placeholder={selected || 'For example, React hooks'} onChange={e=>setTopic(e.target.value)}/>
            </label>
            <button className={primary} disabled={pending}>Generate {mode==='Quiz'?'5 questions':'mind map'}</button>
          </form>
          {mode==='Quiz' && practice?.questions && <>
            <h2 className="font-semibold">{practice.topic} · {answers.length} / {practice.questions.length}</h2>
            {current ? <div className="grid gap-3"><p>{current.question}</p>
              {current.options.map((o,i)=><button key={i} className={chip+' text-left'} disabled={pending} onClick={()=>choose(i)}>{i+1}. {o}</button>)}
            </div> : <>
              <p role="status">Score {practice.questions.filter((q,i)=>q.correctIndex===answers[i]).length} / {answers.length}. Missed cards are ready for review. Correct answers return tomorrow.</p>
              {practice.questions.map((q,i)=><div key={i} className="p-3 border rounded-xl">
                <strong>{answers[i]===q.correctIndex?'Correct':'Review'} · {q.question}</strong>
                <p>Your answer · {q.options[answers[i]]}</p><p>Correct answer · {q.options[q.correctIndex]}</p><p>{q.explanation}</p>
              </div>)}
            </>}
            <Sources items={practice.passages}/>
          </>}
          {mode==='Mind map' && practice?.branches && <div>
            <h2 className="mx-auto w-fit max-w-full break-words rounded-xl bg-primary text-primary-foreground px-4 py-2">{practice.topic}</h2>
            <div className="mx-auto h-6 w-px bg-primary"/>
            <div className="grid sm:grid-cols-2 gap-4 border-t border-primary">
              {practice.branches.map((b,i)=><div key={i}>
                <div className="mx-auto h-4 w-px bg-primary"/>
                <div className="bg-muted rounded-xl p-4 break-words"><strong>{b.label}</strong>
                  <ul className="list-disc pl-5 mt-2 text-sm space-y-1">{b.points.map((p,j)=><li key={j}>{p}</li>)}</ul>
                </div>
              </div>)}
            </div><Sources items={practice.passages}/>
          </div>}
        </>}
        {mode==='Review' && <>
          <h2 className="font-semibold">Recall practice · {due.length} due of {cards.length}</h2>
          {card ? <div className="space-y-4 rounded-xl border p-5">
            <small>{card.topic}</small><p>{card.front}</p>
            {!show?<button className={chip} onClick={()=>setShow(true)}>Reveal answer</button>:<>
              <p>{card.back}</p>
              <div className="flex gap-2">{[false,true].map(ok=><button key={String(ok)} className={chip} onClick={()=>{
                setCards(cards.map(c=>c===card?review(c,ok,Date.now()):c));setShow(false);setNow(Date.now());
              }}>{ok?'Remembered':'Again in 10 min'}</button>)}</div>
            </>}
          </div>:<p>{cards.length?'Next review · '+new Date(Math.min(...cards.map(c=>c.due))).toLocaleString():'Finish a quiz to create your first review cards.'}</p>}
          <h3>Topics below 70% · last five attempts per topic</h3>
          {!weak.length && <p className="text-sm">No weak topics detected yet.</p>}
          {weak.map(w=><button className={chip} key={w.topic} onClick={()=>{setTopic(w.topic.slice(0,180));setMode('Quiz');setPractice(undefined)}}>{w.topic} · {w.average}% → Quiz</button>)}
          <button className={primary} onClick={()=>prompt('Create a personalized seven-day learning roadmap with exercises, checkpoints and review sessions. '+(weak.length?'Prioritize these topics and scores: '+weak.map(w=>w.topic+' '+w.average+'%').join(', '):'My goal is '))}>Plan my week →</button>
          <Link className="block text-primary" to="/interview">Mock interview and reports →</Link>
          {!!scores.length && <details><summary>Recent results on this browser</summary>{scores.map((s,i)=><p key={i}>{s.kind} · {s.topic} · {s.percent}%</p>)}</details>}
          {(scores.length>0||cards.length>0)&&<button className={chip} onClick={()=>{if(confirm('Delete quiz and interview scores and review cards on this browser?')){setCards([]);setScores([]);setShow(false)}}}>Clear practice data</button>}
        </>}
        {pending && <p role="status" className="thinking text-primary">DEVI is thinking…</p>}
        {error && <p role="alert" className="border rounded-xl p-3 text-sm bg-red-500/10">{error}</p>}
      </div>
      <aside className="space-y-4 min-w-0">
        {mode!=='Room' && <section className="rounded-2xl border bg-card p-4 space-y-3 text-sm">
          <label className="block font-semibold" htmlFor="source">Study material</label>
          <select id="source" className="study-input w-full" value={chat.noteId} disabled={locked} onChange={e=>{
            const currentMode=mode;open(blank(e.target.value));setMode(currentMode);setDraft(draft)
          }}><option value="">General question</option>
            {chat.noteId && !notes.data?.some(n=>n._id===chat.noteId) && <option value={chat.noteId}>Previously selected note</option>}
            {notes.data?.map(n=><option key={n._id} value={n._id}>{n.title}</option>)}
          </select>
          {notes.error && <button onClick={()=>notes.refetch()}>Retry loading notes</button>}
          <label className="block rounded-xl border border-dashed p-3 break-words cursor-pointer"
            onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();attach(e.dataTransfer.files[0])}}>
            {file?.name || (chat.fileName?'Reattach '+chat.fileName:'Choose or drop a file')}
            <input type="file" className="block mt-2 w-full text-xs" disabled={locked} accept=".pdf,.pptx,.txt,.md,.csv"
              onChange={e=>{attach(e.target.files?.[0]);e.target.value=''}}/>
          </label>
          {(chat.fileName || chat.noteId) && <button disabled={locked} onClick={()=>open(blank())}>Remove material</button>}
          <p className="text-xs text-muted-foreground">{deviceMode && 'For document questions, YuviStack receives the file or note ID and search terms. Inference runs here.'} Changing material starts a new chat. On send, the server selects up to three passages from the first million characters to share with DEVI. Check citations against the excerpts.</p>
        </section>}
        <section className="rounded-2xl border bg-card p-4 space-y-3 text-sm">
          <h2 className="font-semibold">Recent chats</h2>
          <p className="text-xs text-muted-foreground">Last 15 chats, up to 20 exchanges each, including excerpts, on this browser only. Files must be reattached.</p>
          {history.map(item=><div key={item.id} className="flex gap-2 justify-between">
            <button className="truncate text-left text-primary" disabled={locked} onClick={()=>open(item)}>{item.turns[0].content}</button>
            <button aria-label="Delete conversation" disabled={locked} onClick={()=>{
              if(!confirm('Delete this conversation?'))return;
              setHistory(history.filter(c=>c.id!==item.id));if(chat.id===item.id)open(blank());
            }}>×</button>
          </div>)}
        </section>
      </aside>
    </div>
  </section>;
}
