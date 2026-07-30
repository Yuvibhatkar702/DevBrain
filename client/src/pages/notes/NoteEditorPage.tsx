import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Pin, Star, Trash2 } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Button } from '@/components/ui';

export default function NoteEditorPage() {
  const { id } = useParams();
  const isNew = id === 'new';
  const [title, setTitle] = useState(isNew ? '' : 'React Hooks Deep Dive');
  const [content, setContent] = useState(isNew ? '' : 'Understanding the dependency array...');
  const [isSaving, setIsSaving] = useState(false);
  const [isPinned, setIsPinned] = useState(true);

  // Debounced save mockup
  useEffect(() => {
    if (!title && !content) return;
    setIsSaving(true);
    const timer = setTimeout(() => {
      setIsSaving(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [title, content]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-[calc(100vh-4rem)] flex-col space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/notes" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          <div className="text-sm text-muted-foreground">{isSaving ? 'Saving...' : 'Saved'}</div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setIsPinned(!isPinned)}>
            <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
          </Button>
          <Button variant="ghost" size="sm"><Star className="h-4 w-4" /></Button>
          {!isNew && <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></Button>}
        </div>
      </div>

      <input
        type="text"
        placeholder="Note Title"
        className="bg-transparent text-4xl font-bold focus:outline-none"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <div className="flex gap-2 border-b pb-4">
        <input type="text" placeholder="Add tags..." className="bg-transparent text-sm text-muted-foreground focus:outline-none" />
      </div>

      <textarea
        className="flex-1 resize-none bg-transparent font-mono text-sm focus:outline-none"
        placeholder="Start writing in Markdown..."
        value={content}
        onChange={e => setContent(e.target.value)}
      />
    </motion.div>
  );
}