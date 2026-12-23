import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';

type RoomData = {
  owner: boolean;
  expires: string;
  messages: { _id: string; name: string; text: string; at: string }[];
};

export default function Room({active}:{active:boolean}) {
  const [code, setCode] = useState('');
  const [invite, setInvite] = useState('');
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const cache = useQueryClient();
  const key = ['study-room', code];
  const room = useQuery<RoomData>({
    queryKey: key, enabled: active && !!code, retry: false, gcTime: 0,
    refetchInterval: q => q.state.error ? false : 8000,
    queryFn: async ({signal}) => (await api.post('/rooms/sync', {code}, {signal})).data,
  });
  function leave() {
    cache.removeQueries({queryKey:key});
    setCode(''); setDraft(''); setInvite('');
  }
  async function act(action: 'create'|'send'|'close') {
    if (busy) return;
    setBusy(true);
    try {
      if (action === 'create') setCode((await api.post('/rooms')).data.code);
      else {
        await cache.cancelQueries({queryKey:key});
        const res = await api.post('/rooms/sync', {code, ...(action === 'close' ? {close:true} : {text:draft})});
        if (action === 'close') leave();
        else { cache.setQueryData(key, res.data); setDraft(''); }
      }
    } catch (e) { toast.error(String(e)); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3">
    <h2 className="font-semibold">Study room</h2>
    <p className="text-sm text-muted-foreground">Anyone signed in with the code can see your name and the last 100 messages for 24 hours from creation. Your DEVI chats stay separate.</p>
    {!code ? <div className="flex flex-wrap items-center gap-3">
      <button disabled={busy} onClick={()=>act('create')}>Create room</button>
      <input aria-label="Room code" className="study-input" value={invite} placeholder="Paste invite code" onChange={e=>setInvite(e.target.value.trim())}/>
      <button disabled={busy || !/^[a-f0-9]{32}$/.test(invite)} onClick={()=>setCode(invite)}>Join room</button>
    </div> : <>
      <div className="flex flex-wrap gap-3"><code className="break-all select-all">{code}</code>
        <button disabled={busy} onClick={leave}>Leave</button>
        {room.data?.owner && <button disabled={busy} onClick={()=>{if(confirm('Close this room for everyone?')) void act('close')}}>Close for everyone</button>}
      </div>
      {room.error && <p role="alert">{room.error.message} <button onClick={()=>room.refetch()}>Retry</button></p>}
      {room.data && <>
        <form className="flex gap-2" onSubmit={e=>{e.preventDefault(); if(draft.trim()) void act('send')}}>
          <input aria-label="Room message" className="study-input" maxLength={1000} disabled={busy} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Share a question or solution"/>
          <button disabled={busy || !draft.trim()}>Send</button>
        </form>
        <div className="space-y-3 max-h-80 overflow-auto" aria-live="polite">
          {[...room.data.messages].reverse().map(m=><p className="break-words" key={m._id}><strong>{m.name}</strong> · {new Date(m.at).toLocaleTimeString()}<br/>{m.text}</p>)}
        </div>
      </>}
    </>}
  </section>;
}
