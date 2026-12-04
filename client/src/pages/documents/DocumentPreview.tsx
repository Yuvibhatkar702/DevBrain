import { useEffect, useState } from 'react';
import api from '@/lib/api';

const imageTypes: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif',
};

type Preview = { kind: 'image' | 'pdf'; url: string } | { kind: 'text' | 'message'; text: string };

export default function DocumentPreview({ id, name }: { id: string; name: string }) {
  const [preview, setPreview] = useState<Preview>();
  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;
    async function load() {
      const extension = name.split('.').pop()?.toLowerCase() || '';
      const imageType = Object.hasOwn(imageTypes, extension) ? imageTypes[extension] : undefined;
      const isText = ['txt', 'md', 'csv', 'json', 'log'].includes(extension);
      if (!imageType && extension !== 'pdf' && !isText) {
        setPreview({ kind: 'message', text: 'Download this file to open it in a compatible app.' });
        return;
      }
      const blob = await api.get<Blob, Blob>('/documents/' + id + '/download', { responseType: 'blob', signal: controller.signal });
      if (isText) {
        const text = await blob.slice(0, 256 * 1024).text();
        if (!controller.signal.aborted) setPreview({ kind: 'text', text: text + (blob.size > 256 * 1024 ? '\n… Preview truncated. Download for the full text.' : '') });
        return;
      }
      if (!imageType && !/^%PDF-/.test(await blob.slice(0, 5).text())) throw new Error('Invalid PDF');
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob.slice(0, blob.size, imageType || 'application/pdf'));
      setPreview({ kind: imageType ? 'image' : 'pdf', url });
    }
    load().catch(() => {
      if (!controller.signal.aborted) setPreview({ kind: 'message', text: 'Preview unavailable. You can download the original file.' });
    });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [id, name]);
  if (!preview) return <p role="status">Loading preview…</p>;
  if (preview.kind === 'image') return <img className="mx-auto max-h-[65vh] max-w-full object-contain" alt={name} src={preview.url}
    onError={() => setPreview({ kind: 'message', text: 'Image preview unavailable. Download the original file.' })} />;
  if (preview.kind === 'pdf') return <object data={preview.url} type="application/pdf" aria-label={name} className="h-[65vh] w-full"><p>Download to view this PDF on your device.</p></object>;
  return 'text' in preview && <p className="max-h-[65vh] overflow-auto whitespace-pre-wrap break-words">{preview.text}</p>;
}
