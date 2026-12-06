import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import api from '@/lib/api';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export default function DocumentCover({ id, name }: { id: string; name: string }) {
  const frame = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [hasPage, setHasPage] = useState(false);
  const extension = name.includes('.') ? name.split('.').pop()!.toLowerCase() : 'file';

  useEffect(() => {
    const controller = new AbortController();
    let url = '';
    let disposePdf: (() => void) | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void load().catch(() => { /* The file cover remains available. */ });
    });
    observer.observe(frame.current!);
    async function load() {
      const isImage = /^(png|jpe?g|webp|avif|gif)$/.test(extension);
      const isText = /^(txt|md|csv|log|json)$/.test(extension);
      if (!isImage && !isText && extension !== 'pdf') return;
      const blob = await api.get<Blob, Blob>('/documents/' + id + '/download', { responseType: 'blob', signal: controller.signal });
      if (controller.signal.aborted) return;
      if (isImage) {
        url = URL.createObjectURL(blob);
        setImage(url);
      } else if (isText) {
        const text = await blob.slice(0, 1400).text();
        if (!controller.signal.aborted) setExcerpt(text);
      } else {
        const pdfjs = await import('pdfjs-dist');
        const data = await blob.arrayBuffer();
        if (controller.signal.aborted) return;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const task = pdfjs.getDocument({ data, isEvalSupported: false });
        disposePdf = () => { void task.destroy().catch(() => {}); };
        const page = await (await task.promise).getPage(1);
        const target = canvas.current;
        if (!target || controller.signal.aborted) return;
        const viewport = page.getViewport({ scale: 360 / page.getViewport({ scale: 1 }).width });
        target.width = viewport.width;
        target.height = Math.min(viewport.height, 700);
        await page.render({ canvas: target, viewport }).promise;
        if (!controller.signal.aborted) setHasPage(true);
        disposePdf();
        disposePdf = undefined;
      }
    }
    return () => { controller.abort(); observer.disconnect(); disposePdf?.(); if (url) URL.revokeObjectURL(url); };
  }, [id, extension]);
  return <span className="scan-mat" ref={frame} aria-hidden="true">
    <span className="scan-paper">
      {image ? <img src={image} alt="" onError={()=>setImage('')}/> : excerpt ? <span className="scan-excerpt">{excerpt}</span> : !hasPage && <span className="scan-file"><FileText size={30}/>{extension.toUpperCase().slice(0,12)}</span>}
      <canvas ref={canvas} hidden={!hasPage}/>
    </span>
  </span>;
}
