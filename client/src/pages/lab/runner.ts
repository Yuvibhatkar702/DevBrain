import pythonWorker from './python-worker.js?raw';
import runtimeUrl from '@micropython/micropython-webassembly-pyscript/micropython.mjs?url';
import wasmUrl from '@micropython/micropython-webassembly-pyscript/micropython.wasm?url';

import api from '@/lib/api';

export type Language = 'Python' | 'JavaScript' | 'Java' | 'C' | 'C++';

async function asset(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Could not load the compiler. Please retry.');
  return response;
}

export async function runProgram(language: Language, code: string, input: string, signal: AbortSignal, filename?: string): Promise<string> {
  if (signal.aborted) throw new Error('Stopped.');
  if (language === 'Java' || language === 'C' || language === 'C++') {
    const response = await api.post('/compiler/run', { language, code, input, filename, allowHosted: true }, { signal });
    if (typeof response.data?.output !== 'string') throw new Error('The compiler returned no output response. Please check the API connection.');
    return response.data.output;
  }
  if (language === 'JavaScript') {
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL('./javascript.worker.ts', import.meta.url), { type: 'module' });
      const finish = (result: string) => { cleanup(); resolve(result); };
      const stop = () => finish('Execution stopped.');
      const timer = setTimeout(() => finish('Execution time limit reached.'), 10000);
      const cleanup = () => { clearTimeout(timer); signal.removeEventListener('abort', stop); worker.terminate(); };
      worker.onmessage = event => finish(String(event.data).slice(0, 24000));
      worker.onerror = () => { cleanup(); reject(new Error('Could not start JavaScript.')); };
      signal.addEventListener('abort', stop, { once: true });
      worker.postMessage({ code, input });
    });
  }
  const [runtime, wasm] = await Promise.all([
    asset(runtimeUrl, signal).then(r => r.text()), asset(wasmUrl, signal).then(r => r.arrayBuffer()),
  ]);
  signal.throwIfAborted();
  return new Promise(resolve => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.sandbox.add('allow-scripts');
    const finish = (message: string) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
      window.removeEventListener('message', receive);
      frame.remove();
      resolve(message);
    };
    const stop = () => finish('Execution stopped.');
    const timer = setTimeout(() => finish('Execution time limit reached.'), 10000);
    const receive = (event: MessageEvent) => {
      if (event.source === frame.contentWindow && typeof event.data === 'string') finish(event.data.slice(0, 24000));
    };
    window.addEventListener('message', receive);
    signal.addEventListener('abort', stop, { once: true });
    frame.onload = () => frame.contentWindow?.postMessage({ worker: pythonWorker, runtime, wasm, input, code }, '*');
    frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: data:; worker-src blob: data:; connect-src blob: data:"><script>
      onmessage = event => {
        if (event.source !== parent) return;
        const worker = new Worker('data:text/javascript;charset=utf-8,' + encodeURIComponent(event.data.worker), {type:'module'});
        worker.onmessage = e => { worker.terminate(); parent.postMessage(String(e.data).slice(0,24000), '*'); };
        worker.onerror = e => { worker.terminate(); parent.postMessage(e.message || 'Could not start Python.', '*'); };
        worker.postMessage(event.data);
      };
    </script>`;
    document.body.appendChild(frame);
  });
}
