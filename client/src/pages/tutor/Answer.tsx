import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import highlight from 'rehype-highlight';
import toast from 'react-hot-toast';

function CodeBlock({children}:{children?: React.ReactNode}) {
  const pre = useRef<HTMLPreElement>(null);
  return <div className="my-3 rounded-xl bg-slate-950 text-slate-100 overflow-hidden">
    <button className="block ml-auto p-2 text-xs" onClick={async()=>{
      try {await navigator.clipboard.writeText(pre.current?.textContent || ''); toast.success('Code copied')}
      catch {toast.error('Select the code and copy manually.')}
    }}>Copy code</button>
    <pre ref={pre} className="overflow-x-auto p-3 pt-0">{children}</pre>
  </div>;
}
export function Answer({text}:{text:string}) {
  return <div className="devi-answer break-words overflow-x-auto">
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[[highlight,{ignoreMissing:true}]]}
      components={{pre: CodeBlock, img:()=>null}}>{text}</ReactMarkdown>
  </div>
}

export function Dictate({append}:{append:(s:string)=>void}) {
  const ref = useRef<any>(null);
  const [active, setActive] = useState(false);
  const [lang,setLang] = useState('en-IN');
  useEffect(()=>()=>{if(ref.current){ref.current.onresult=null;ref.current.abort()}},[]);
  const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Recognition) return null;
  function toggle() {
    if(active){ref.current?.stop(); return}
    try {
      const mic = new Recognition();
      ref.current = mic;
      mic.lang = lang;
      mic.onresult = (e:any)=>append(e.results[0][0].transcript);
      mic.onerror = (e:any)=>{if(e.error!=='aborted') toast.error('Voice input unavailable. Check microphone access.')};
      mic.onend = ()=>setActive(false);
      mic.start(); setActive(true);
    } catch {setActive(false); toast.error('Unable to start microphone.')}
  }
  return <div className="flex items-center gap-1">
    <select className="bg-card" aria-label="Speech language" value={lang} onChange={e=>setLang(e.target.value)} disabled={active}>
      <option value="en-IN">EN</option><option value="hi-IN">हिंदी</option><option value="mr-IN">मराठी</option>
    </select>
    <button type="button" aria-pressed={active} onClick={toggle}>{active?'Stop mic':'Dictate'}</button>
  </div>
}
