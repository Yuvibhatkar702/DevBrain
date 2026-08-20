import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Pin, Star, Trash2 } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router';
import { Button } from '@/components/ui';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isLoading, setIsLoading] = useState(!isNew);
  
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialLoad = useRef(true);
  const savedNoteId = useRef<string | null>(isNew ? null : (id || null));

  useEffect(() => {
    if (!isNew && id) {
      fetchNote();
    }
  }, [id]);

  const fetchNote = async () => {
    try {
      setIsLoading(true);
      const res: any = await api.get(`/notes/${id}`);
      setTitle(res.data.title || '');
      setContent(res.data.content || '');
      setTags(res.data.tags?.join(', ') || '');
      setIsPinned(res.data.isPinned || false);
      isInitialLoad.current = false;
    } catch (err) {
      toast.error('Failed to load note');
      navigate('/notes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoading || isInitialLoad.current) return;
    
    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    saveTimeout.current = setTimeout(() => {
      saveNote();
    }, 1500);

    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [title, content, isPinned, tags]);

  // When changing from new note to edit mode, flip initialLoad to false so saving starts
  useEffect(() => {
    if (isNew) {
      isInitialLoad.current = false;
    }
  }, []);

  const saveNote = async () => {
    if (!title && !content) return;
    try {
      setIsSaving(true);
      const payload = {
        title: title || 'Untitled',
        content,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        isPinned
      };

      if (savedNoteId.current) {
        await api.put(`/notes/${savedNoteId.current}`, payload);
      } else {
        const res: any = await api.post('/notes', payload);
        savedNoteId.current = res.data._id;
        // Optional: you could navigate to the real ID here without full reload
        window.history.replaceState(null, '', `/notes/${res.data._id}`);
      }
    } catch (err) {
      toast.error('Failed to save note');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!savedNoteId.current) return;
    if (confirm('Are you sure you want to delete this note?')) {
      try {
        await api.delete(`/notes/${savedNoteId.current}`);
        toast.success('Note deleted');
        navigate('/notes');
      } catch (err) {
        toast.error('Failed to delete note');
      }
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-foreground border-t-transparent rounded-full animate-spin"></div></div>;
  }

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
          {savedNoteId.current && (
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <input
        type="text"
        placeholder="Note Title"
        className="bg-transparent text-4xl font-bold focus:outline-none"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <div className="flex gap-2 border-b border-border-color pb-4">
        <input 
          type="text" 
          placeholder="Add tags (comma separated)..." 
          className="bg-transparent text-sm text-muted-foreground focus:outline-none w-full" 
          value={tags}
          onChange={e => setTags(e.target.value)}
        />
      </div>

      <textarea
        className="flex-1 resize-none bg-transparent font-mono text-sm focus:outline-none"
        placeholder="Start writing..."
        value={content}
        onChange={e => setContent(e.target.value)}
      />
    </motion.div>
  );
}