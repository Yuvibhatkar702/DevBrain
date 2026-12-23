import toast from 'react-hot-toast';
import {useSyncExternalStore} from 'react';

const listeners = new Set<()=>void>();
let state = 'On device · no API key';
function report(value:string) { state=value; listeners.forEach(f=>f()); }
export function useDeviceStatus() {
  return useSyncExternalStore(fn=>{listeners.add(fn);return ()=>{listeners.delete(fn)}},()=>state,()=>state);
}

let worker:Worker|undefined;
let busy = false;
let approved = false;
let idle:ReturnType<typeof setTimeout>;
const cancelled = 'Stopped on this device.';
const toastId = 'devi-inference';

function release() {
  worker?.terminate();
  worker = undefined;
}
function runWorker(messages:unknown[],limit:number,signal:AbortSignal) {
  if (!approved) {
    approved = window.confirm('Run DEVI on this device? Qwen needs a 512 MB model plus runtime files from Hugging Face and jsDelivr. Your browser can reuse cached files. Use Wi-Fi if needed. Cancel to skip.');
    if (!approved) throw new Error('Model download skipped. You can retry whenever ready.');
  }
  clearTimeout(idle);
  worker ??= new Worker('/devi.worker.js',{type:'module'});
  const current = worker;
  return new Promise<string>((resolve,reject)=>{
    function fail(message:string) {
      release();approved=false;reject(new Error(message));
    }
    const stop = ()=>fail(cancelled);
    if(signal.aborted) return stop();
    signal.addEventListener('abort',stop,{once:true});
    current.onerror = ()=>fail('Browser AI could not start. Refresh the page and try again.');
    current.onmessage = ({data})=>{
      if(data.status) { report(data.status); return; }
      signal.removeEventListener('abort',stop);
      if(data.error) return fail(data.error);
      idle = setTimeout(release,300000);
      resolve(data.text);
    };
    report('Preparing Qwen on this device…');
    current.postMessage({messages,limit});
  });
}

export async function generate(system:string, input:string, limit:number, schema?:object):Promise<string> {
  if(busy) throw new Error('DEVI is working on another request. Wait or stop it first.');
  busy = true;
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),600000);
  const show = ()=>toast.loading(<span>{state} <button className="underline ml-2" onClick={()=>controller.abort()}>Stop</button></span>,{id:toastId,duration:Infinity});
  listeners.add(show);
  report('Checking this device…');
  try {
    const messages = [{role:'system',content:system},{role:'user',content:input}];
    const native = (window as any).LanguageModel;
    const signal = controller.signal;
    if(native) {
      let session;
      try {
        if(await native.availability()==='available' && !signal.aborted) {
          report('Using the built-in browser model…');
          session = await native.create({initialPrompts:[messages[0]],signal});
          const text = await session.prompt(input,{signal,...(schema?{responseConstraint:schema}:{})});
          if(text?.trim()){report('Built-in model · ready');return text.trim()}
        }
      } catch { /* Unsupported language, schema or runtime. Try the portable engine. */ }
      finally {session?.destroy()}
    }
    if(signal.aborted) throw new Error(cancelled);
    const text = await runWorker(messages,limit,signal);
    report('Qwen · on device');
    return text;
  } catch(error) {
    report('On device · retry available');
    if(controller.signal.aborted) throw new Error(cancelled);
    throw error;
  } finally {
    busy=false;clearTimeout(timer);listeners.delete(show);toast.dismiss(toastId);
  }
}
