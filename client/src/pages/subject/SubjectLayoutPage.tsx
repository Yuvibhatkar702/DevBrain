import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'react-hot-toast';
import { useParams, useNavigate, useLocation, useOutletContext } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Circle, BookOpen, Code2, Link as LinkIcon, X, PanelLeftClose, PanelLeft, ChevronDown, ChevronRight, ChevronLeft, FileCode, Plus, Trash2, ExternalLink, FolderOpen, Sparkles, Zap, Pencil, UploadCloud, Star, Play, Terminal, Brain } from 'lucide-react';
import ReactQuill, { Quill } from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import ResizeModule from '@botom/quill-resize-module';

import api from '@/lib/api';

if (typeof window !== 'undefined') {
  (window as any).Quill = Quill;
}
Quill.register('modules/resize', ResizeModule);

const notebookFonts = ['inter', 'roboto', 'poppins', 'montserrat', 'lora'];
const fontFormat = Quill.import('formats/font') as { whitelist: string[] };
fontFormat.whitelist = [...fontFormat.whitelist, ...notebookFonts];
Quill.register('formats/font', fontFormat, true);
import Editor, { loader } from '@monaco-editor/react';
import { useSubjectData, type TopicData } from './useSubjectData';
import { BulkImportModal } from './BulkImportModal';
import { AiChatWidget } from '../../components/AiChatWidget';
import { TopicQuizModal } from '../../components/TopicQuizModal';
import { markdownToCleanHtml } from '../../lib/helpers';
import { registerPasteSanitizer } from '@/lib/pasteSanitizer';
import { useTheme } from '../../contexts/ThemeContext';
import { useDialog } from '../../contexts/DialogContext';
import { motion, AnimatePresence } from 'framer-motion';

const uploadImageToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);
  try {
    const response: any = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    const url = response.url || '';
    if (url && url.includes('cloudinary.com') && url.includes('/upload/')) {
      return url.replace('/upload/', '/upload/f_auto,q_auto,w_1600/');
    }
    return url;
  } catch (error) {
    toast.error('Failed to upload image');
    return '';
  }
};

loader.config({
  paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' },
});

const getLanguageFromFileName = (fileName: string = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx': return 'javascript';
    case 'ts':
    case 'tsx': return 'typescript';
    case 'java': return 'java';
    case 'py': return 'python';
    case 'cpp':
    case 'c':
    case 'h': return 'cpp';
    case 'html': return 'html';
    case 'css': return 'css';
    case 'json': return 'json';
    case 'sql': return 'sql';
    default: return 'javascript';
  }
};

const THEME_COLORS = [
  '#ffffff', '#f87171', '#fb923c', '#fbbf24', '#a3e635', '#4ade80', '#34d399', '#2dd4bf', '#38bdf8', '#818cf8', '#c084fc', '#f472b6',
  '#94a3b8', '#dc2626', '#ea580c', '#d97706', '#65a30d', '#16a34a', '#059669', '#0d9488', '#0284c7', '#4f46e5', '#9333ea', '#e11d48',
  '#000000', '#7f1d1d', '#7c2d12', '#78350f', '#3f6212', '#14532d', '#064e3b', '#134e4a', '#0c4a6e', '#312e81', '#581c87', '#881337'
];

let activeImageNode: HTMLElement | null = null;

if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Backspace' || e.key === 'Delete') && activeImageNode && (window as any).QuillInstance) {
      const resizer = document.getElementById('editor-resizer');
      if (resizer && resizer.contains(document.activeElement)) {
        if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
        const blot = Quill.find(activeImageNode);
        if (blot) {
          const quill = (window as any).QuillInstance;
          const index = quill.getIndex(blot);
          if (index !== -1) {
            quill.deleteText(index, 1);
            activeImageNode = null;
            document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
            e.preventDefault();
          }
        }
      }
    }
  });
}

const quillModules = {
  resize: {
    locale: {},
    showSize: true,
    toolbar: { alignTools: true, sizeTools: true },
    onSelect: (element: HTMLElement) => { activeImageNode = element; },
    onImageUpload: async (file: File) => {
      const toastId = toast.loading('Uploading pasted image...');
      const url = await uploadImageToCloudinary(file);
      toast.dismiss(toastId);
      return url || false;
    }
  },
  toolbar: {
    container: [
      [{ 'header': [1, 2, 3, false] }, { font: [false, ...notebookFonts] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': THEME_COLORS }, { 'background': THEME_COLORS }],
      [{ 'align': [] }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['image', 'deleteImage']
    ],
    handlers: {
      image: function (this: any) {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
          if (input.files && input.files[0]) {
            const file = input.files[0];
            input.value = '';
            const toastId = toast.loading('Uploading image...');
            const url = await uploadImageToCloudinary(file);
            toast.dismiss(toastId);

            if (url) {
              const range = this.quill.getSelection(true);
              this.quill.insertEmbed(range.index, 'image', url);
              this.quill.setSelection(range.index + 1);
            }
          }
        };
      },
      deleteImage: function (this: any) {
        if (activeImageNode && document.body.contains(activeImageNode)) {
          const blot = Quill.find(activeImageNode);
          if (blot) {
            const index = this.quill.getIndex(blot);
            if (index !== -1) {
              this.quill.deleteText(index, 1);
              activeImageNode = null;
              document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
              return;
            }
          }
        }
        const range = this.quill.getSelection(true);
        if (range && range.length > 0) {
          this.quill.deleteText(range.index, range.length);
        } else if (range) {
          this.quill.deleteText(range.index, 1);
        }
      }
    }
  }
};

export default function SubjectLayoutPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { theme } = useTheme();
  const { showConfirm, showPrompt } = useDialog();

  const { subject, isLoading, updateTopicMutation, createPhaseMutation, createTopicMutation, deleteSubjectMutation, deleteTopicMutation, deletePhaseMutation, renameSubjectMutation, renamePhaseMutation, renameTopicMutation, seedPresetSyllabusMutation, bulkImportSyllabusMutation } = useSubjectData(subjectId);

  const searchParams = new URLSearchParams(location.search);
  const topicId = searchParams.get('topic') || searchParams.get('topicId');

  const [activeTopic, setActiveTopic] = useState<TopicData | null>(null);
  const [editedTopic, setEditedTopic] = useState<TopicData | null>(null);
  const [activeTab, setActiveTab] = useState<'notes' | 'code' | 'resources'>('notes');
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isOutputOpen, setIsOutputOpen] = useState(false);
  const [codeOutput, setCodeOutput] = useState<Array<{ type: 'log' | 'error'; text: string }>>([]);
  const [htmlPreview, setHtmlPreview] = useState<string | null>(null);

  const activeRun = useRef<AbortController | null>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    setRunning(false);
    setIsOutputOpen(false);
    return () => activeRun.current?.abort();
  }, [activeFileIndex, editedTopic?.id]);

  const runCurrentCode = async () => {
    const file = editedTopic?.codeFiles?.[activeFileIndex];
    if (!file) return;
    activeRun.current?.abort();
    const controller = new AbortController();
    activeRun.current = controller;
    const lang = getLanguageFromFileName(file.name);
    setIsOutputOpen(true);
    setHtmlPreview(lang === 'html' ? file.content : null);
    if (lang === 'html') { setCodeOutput([]); return; }
    if (lang !== 'python' && lang !== 'javascript') {
      setCodeOutput([{ type:'error', text:'Run a .py, .js, or .html file. Other file types can be edited here.' }]);
      return;
    }
    setRunning(true);
    setCodeOutput([{ type:'log', text:'Running…' }]);
    try {
      const { runProgram } = await import('../lab/runner');
      const output = await runProgram(lang === 'python' ? 'Python' : 'JavaScript', file.content, '', controller.signal);
      if (!controller.signal.aborted) setCodeOutput([{type:'log', text:output}]);
    } catch (error) {
      if (!controller.signal.aborted) setCodeOutput([{type:'error', text:String(error)}]);
    } finally {
      if (controller === activeRun.current) setRunning(false);
    }
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const outletContext = useOutletContext<{ sidebarCollapsed?: boolean; setSidebarCollapsed?: (v: boolean) => void } | null>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(typeof window !== 'undefined' ? window.innerWidth >= 768 : true);
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isSidebarOpen && typeof window !== 'undefined' && window.innerWidth >= 768) {
      outletContext?.setSidebarCollapsed?.(true);
    }
  }, [isSidebarOpen]);

  useEffect(() => {
    if (outletContext?.sidebarCollapsed === false && isSidebarOpen && typeof window !== 'undefined' && window.innerWidth >= 768) {
      setIsSidebarOpen(false);
    }
  }, [outletContext?.sidebarCollapsed]);

  useEffect(() => {
    if (subject && subject.topics && subject.topics.length === 0) {
      setIsSidebarOpen(true);
    }
  }, [subject]);

  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const editedTopicRef = useRef<TopicData | null>(null);
  const activeTopicRef = useRef<TopicData | null>(null);
  const reactQuillRef = useRef<ReactQuill>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainContentRef.current) mainContentRef.current.scrollTop = 0;
  }, [activeTab, editedTopic?.id]);

  useEffect(() => { editedTopicRef.current = editedTopic; }, [editedTopic]);

  useEffect(() => {
    if (reactQuillRef.current) {
      const quill = reactQuillRef.current.getEditor();
      (window as any).QuillInstance = quill;
      const cleanup = registerPasteSanitizer(quill);
      return () => cleanup();
    }
  }, [editedTopic?.id, activeTab]);

  useEffect(() => { activeTopicRef.current = activeTopic; }, [activeTopic]);

  const flushPendingSave = async () => {
    const currentEdited = editedTopicRef.current;
    const currentActive = activeTopicRef.current;
    if (currentEdited && currentActive && currentEdited.id === currentActive.id) {
      if (JSON.stringify(currentEdited) !== JSON.stringify(currentActive)) {
        try {
          setIsSaving(true);
          await updateTopicMutation.mutateAsync(currentEdited);
          setActiveTopic(currentEdited);
          activeTopicRef.current = currentEdited;
          setLastSaved(new Date());
        } catch (err) {
          console.error("Flush save error:", err);
        } finally {
          setIsSaving(false);
        }
      }
    }
  };

  const orderedTopics = React.useMemo(() => {
    if (!subject) return [];
    const groups = subject.phases.reduce((acc, phase) => {
      acc[phase.name] = [];
      return acc;
    }, {} as Record<string, TopicData[]>);

    subject.topics.forEach(topic => {
      const phaseName = topic.phase || 'General Topics';
      if (!groups[phaseName]) groups[phaseName] = [];
      groups[phaseName].push(topic);
    });
    return Object.values(groups).flat();
  }, [subject]);

  const currentTopicIndex = orderedTopics.findIndex(t => t.id === editedTopic?.id);
  const prevTopic = currentTopicIndex > 0 ? orderedTopics[currentTopicIndex - 1] : null;
  const nextTopic = (currentTopicIndex >= 0 && currentTopicIndex < orderedTopics.length - 1)
    ? orderedTopics[currentTopicIndex + 1]
    : null;

  const navigateToTopic = async (targetTopic: TopicData | null) => {
    if (!targetTopic) return;
    await flushPendingSave();
    navigate(`/subjects/${subjectId}?topic=${targetTopic.id}`);
    if (mainContentRef.current) mainContentRef.current.scrollTop = 0;
  };

  useEffect(() => {
    if (!editedTopic || !activeTopic) return;
    if (JSON.stringify(editedTopic) === JSON.stringify(activeTopic)) return;

    setIsSaving(true);
    const timeoutId = setTimeout(async () => {
      setActiveTopic(editedTopic);
      try {
        await updateTopicMutation.mutateAsync(editedTopic);
      } catch (err) {
        toast.error("Auto-save failed");
      }
      setIsSaving(false);
      setLastSaved(new Date());
    }, 1500);

    return () => clearTimeout(timeoutId);
  }, [editedTopic, activeTopic]);

  // Keyboard shortcut: Ctrl+S / Cmd+S for instant manual save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        flushPendingSave();
        toast.success("Saved!", { id: "manual-save", duration: 1500 });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (subject) {
      let targetTopic = subject.topics.find(t => t.id === topicId) || subject.topics.find(t => t.moduleId === searchParams.get('module'));
      
      if (!targetTopic) {
        // Try to restore from local storage
        const lastViewed = localStorage.getItem(`lastViewedTopic_${subjectId}`);
        targetTopic = subject.topics.find(t => t.id === lastViewed);
        
        // Fallback to the first topic
        if (!targetTopic && subject.topics.length > 0) {
          targetTopic = subject.topics[0];
        }

        if (targetTopic) {
          navigate(`/subjects/${subjectId}?topic=${targetTopic.id}`, { replace: true });
        } else {
          setActiveTopic(null);
          setEditedTopic(null);
        }
        return;
      }
      
      if (targetTopic && (!activeTopic || activeTopic.id !== targetTopic.id)) {
        // Save current topic to local storage for future visits
        localStorage.setItem(`lastViewedTopic_${subjectId}`, targetTopic.id);

        const topicToEdit = { ...targetTopic };
        if (!topicToEdit.codeFiles || topicToEdit.codeFiles.length === 0) {
          topicToEdit.codeFiles = [{ name: 'main.js', content: '' }];
        }
        setActiveTopic(targetTopic);
        setEditedTopic(topicToEdit);
        editedTopicRef.current = topicToEdit;
        activeTopicRef.current = targetTopic;
        setActiveFileIndex(0);
        const phase = targetTopic.phase || 'General Topics';
        setExpandedPhases(prev => ({ ...prev, [phase]: true }));
      }
    }
  }, [subject, topicId, subjectId, navigate, activeTopic]);

  const handleSelectTopic = async (t: TopicData) => {
    if (activeTopic && t.id === activeTopic.id) {
      if (window.innerWidth < 768) setIsSidebarOpen(false);
      return;
    }
    await flushPendingSave();
    navigate(`/subjects/${subjectId}?topic=${t.id}`);
    setActiveTab('notes');
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };



  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading subject...</div>;
  if (!subject) return <div className="p-8 text-center text-muted-foreground">Subject not found.</div>;

  const groupedTopics = subject.phases.reduce((acc, phase) => {
    acc[phase.name] = { topics: [], moduleId: phase.id };
    return acc;
  }, {} as Record<string, { topics: TopicData[], moduleId: string }>);

  subject.topics.forEach(topic => {
    const phaseName = topic.phase || 'General Topics';
    if (!groupedTopics[phaseName]) groupedTopics[phaseName] = { topics: [], moduleId: topic.moduleId };
    groupedTopics[phaseName].topics.push(topic);
  });

  const handleToggleTopicCompleteInSidebar = async (t: TopicData, e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus = !t.completed;
    const updatedTopic = { ...t, completed: newStatus };
    if (editedTopic && editedTopic.id === t.id) {
      setEditedTopic(updatedTopic);
      setActiveTopic(updatedTopic);
    }
    try {
      await updateTopicMutation.mutateAsync(updatedTopic);
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      if (newStatus) toast.success(`"${t.title}" marked as done!`);
      else toast(`"${t.title}" marked as incomplete.`, { icon: '⏪' });
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleToggleTopicStarInSidebar = async (t: TopicData, e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus = !t.isStarred;
    if (editedTopic && editedTopic.id === t.id) {
      setEditedTopic(prev => prev ? { ...prev, isStarred: newStatus } : prev);
      setActiveTopic(prev => prev ? { ...prev, isStarred: newStatus } : prev);
    }
    try {
      await api.patch(`/topics/${t.id}`, { isStarred: newStatus });
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['starred-topics'] });
      if (newStatus) toast.success(`"${t.title}" marked as important!`, { icon: '⭐' });
      else toast(`"${t.title}" removed from important.`, { icon: '☆' });
    } catch (err) {
      if (editedTopic && editedTopic.id === t.id) {
        setEditedTopic(prev => prev ? { ...prev, isStarred: !newStatus } : prev);
        setActiveTopic(prev => prev ? { ...prev, isStarred: !newStatus } : prev);
      }
      toast.error("Failed to update star status");
    }
  };

  const handleToggleComplete = async () => {
    if (editedTopic) {
      const newStatus = !editedTopic.completed;
      const updatedTopic = { ...editedTopic, completed: newStatus };
      setEditedTopic(updatedTopic);
      setActiveTopic(updatedTopic);
      try {
        await updateTopicMutation.mutateAsync(updatedTopic);
        queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
        queryClient.invalidateQueries({ queryKey: ['technologies'] });
        if (newStatus) toast.success('Topic marked as done!');
        else toast('Topic marked as incomplete.', { icon: '⏪' });
      } catch (err) {
        toast.error("Failed to update status");
      }
    }
  };

  const handleDeleteTopic = async () => {
    if (activeTopic) {
      const confirmed = await showConfirm({
        title: 'Delete Topic',
        message: `Are you sure you want to delete the topic "${activeTopic.title}"? This cannot be undone.`,
        confirmText: 'Delete',
        variant: 'danger',
      });
      if (confirmed) {
        try {
          await deleteTopicMutation.mutateAsync(activeTopic.id);
          navigate(`/subjects/${subjectId}`, { replace: true });
        } catch (err) { }
      }
    }
  };

  const addResource = () => {
    if (editedTopic) {
      const current = editedTopic.references || [];
      setEditedTopic({ ...editedTopic, references: [...current, ''] });
    }
  };

  const updateResource = (idx: number, val: string) => {
    if (editedTopic) {
      const current = [...(editedTopic.references || [])];
      current[idx] = val;
      setEditedTopic({ ...editedTopic, references: current });
    }
  };

  const removeResource = (idx: number) => {
    if (editedTopic) {
      const current = [...(editedTopic.references || [])];
      current.splice(idx, 1);
      setEditedTopic({ ...editedTopic, references: current });
    }
  };

  const handleInsertAiNotes = async (aiContent: string, mode: 'append' | 'replace' = 'append') => {
    if (!editedTopic) return;
    const formattedHtml = markdownToCleanHtml(aiContent);
    
    let newNotes = '';
    const existing = editedTopic.notes || '';
    if (mode === 'replace' || !existing || existing === '<p><br></p>' || existing.trim() === '') {
      newNotes = formattedHtml;
    } else {
      newNotes = `${existing}<p><br></p><hr/><p><br></p>${formattedHtml}`;
    }
    
    const updated = { ...editedTopic, notes: newNotes };
    setEditedTopic(updated);
    setActiveTopic(updated);
    editedTopicRef.current = updated;
    activeTopicRef.current = updated;
    setActiveTab('notes');
    
    try {
      setIsSaving(true);
      await updateTopicMutation.mutateAsync(updated);
      setLastSaved(new Date());
      toast.success("✨ DEVI notes written into editor!", { id: 'ai-notes-inserted', duration: 2500 });
    } catch (err) {
      toast.error("Failed to save notes");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-1 h-full w-full bg-background overflow-hidden border-t border-border">

      <div
        className={`w-full md:w-[240px] border-r border-border flex flex-col bg-background shrink-0 absolute md:relative inset-y-0 left-0 z-30 md:z-auto transition-all duration-300 ease-in-out ${isSidebarOpen
          ? 'translate-x-0 opacity-100 pointer-events-auto'
          : '-translate-x-full opacity-0 pointer-events-none md:-ml-[240px] md:w-0 border-none'
          }`}
      >
        <div className="p-2.5 border-b border-border/40 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              onClick={() => navigate('/')}
              className="p-1.5 -ml-1 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="font-bold text-foreground text-sm truncate" title={subject.name}>{subject.name}</h2>
                <button
                  onClick={async () => {
                    const newName = await showPrompt({
                      title: 'Rename Subject',
                      message: 'Enter new subject name:',
                      defaultValue: subject.name,
                      confirmText: 'Rename',
                    });
                    if (newName && newName.trim() && newName.trim() !== subject.name) {
                      await renameSubjectMutation.mutateAsync(newName.trim());
                    }
                  }}
                  className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0"
                  title="Rename subject"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  onClick={async () => {
                    const confirmed = await showConfirm({
                      title: 'Delete Subject',
                      message: `Are you sure you want to delete "${subject.name}"? This cannot be undone.`,
                      confirmText: 'Delete',
                      variant: 'danger',
                    });
                    if (confirmed) {
                      try { await deleteSubjectMutation.mutateAsync(); } catch (err) { }
                    }
                  }}
                  className="p-1 rounded text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                  title="Delete subject"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1 gap-2">
                <span>{subject.topics.filter(t => t.completed).length} / {subject.topics.length} Completed</span>
                <span className="font-semibold text-foreground shrink-0">
                  {subject.topics.length > 0 ? Math.round((subject.topics.filter(t => t.completed).length / subject.topics.length) * 100) : 0}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${subject.topics.length > 0 && subject.topics.filter(t => t.completed).length === subject.topics.length
                    ? 'bg-emerald-500' : 'bg-primary'
                    }`}
                  style={{ width: `${subject.topics.length > 0 ? Math.round((subject.topics.filter(t => t.completed).length / subject.topics.length) * 100) : 0}%` }}
                />
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors shrink-0"
            title="Collapse Sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 flex flex-col">
          {Object.keys(groupedTopics).length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <FolderOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-1">No phases yet</h3>
              <p className="text-xs text-muted-foreground mb-4 max-w-[200px]">
                Create your first phase to start organizing topics for this subject.
              </p>
              <div className="space-y-2 w-full">
                <button
                  onClick={() => setIsBulkImportOpen(true)}
                  className="w-full py-2.5 px-3 flex items-center justify-center gap-2 rounded bg-foreground text-background text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-80 active:opacity-70"
                >
                  <UploadCloud className="h-4 w-4" /> Paste & Import Syllabus
                </button>
                <button
                  onClick={async () => {
                    const phaseName = await showPrompt({
                      title: 'Create Phase',
                      message: 'Enter phase name (e.g., Basics, Advanced):',
                      placeholder: 'Basics',
                      confirmText: 'Create',
                    });
                    if (phaseName && phaseName.trim()) {
                      try {
                        await createPhaseMutation.mutateAsync(phaseName.trim());
                        setExpandedPhases(prev => ({ ...prev, [phaseName.trim()]: true }));
                        toast.success(`Phase "${phaseName.trim()}" created!`);
                      } catch (err) {
                        toast.error("Failed to create phase");
                      }
                    }
                  }}
                  className="w-full py-2 px-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-border text-xs font-medium text-muted-foreground hover:border-primary/50 hover:text-primary transition-all"
                >
                  <Plus className="h-3.5 w-3.5" /> Create Custom Phase
                </button>
              </div>
            </div>
          )}

          {Object.entries(groupedTopics).map(([phase, group]) => (
            <div key={phase} className="mb-4">
              <div className="w-full flex items-start justify-between px-3 py-2.5 sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border/40 z-10 group">
                <button
                  onClick={() => setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }))}
                  className="flex-1 min-w-0 flex items-start gap-2 hover:text-foreground text-left py-0.5"
                >
                  {expandedPhases[phase] ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors break-words leading-relaxed min-w-0">
                    {phase}
                  </h3>
                </button>
                <div className="flex items-center gap-1 shrink-0 pt-0.5">
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const newPhaseName = await showPrompt({
                        title: 'Rename Phase',
                        message: 'Enter new phase name:',
                        defaultValue: phase,
                        confirmText: 'Rename',
                      });
                      if (newPhaseName && newPhaseName.trim() && newPhaseName.trim() !== phase) {
                        await renamePhaseMutation.mutateAsync({ moduleId: group.moduleId, newTitle: newPhaseName.trim() });
                      }
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-primary/10 rounded text-muted-foreground hover:text-primary transition-all shrink-0"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const confirmed = await showConfirm({
                        title: 'Delete Phase',
                        message: `Are you sure you want to delete the phase "${phase}" and ALL its topics? This cannot be undone.`,
                        confirmText: 'Delete',
                        variant: 'danger',
                      });
                      if (confirmed) {
                        try { await deletePhaseMutation.mutateAsync(group.moduleId); } catch (err) { }
                      }
                    }}
                    className="hidden md:inline-flex p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded text-red-400 hover:text-red-500 transition-all shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const topicTitle = await showPrompt({
                        title: 'New Topic',
                        message: 'Enter new topic title:',
                        placeholder: 'e.g. Binary Search',
                        confirmText: 'Create',
                      });
                      if (topicTitle && topicTitle.trim()) {
                        try {
                          const newTopic = await createTopicMutation.mutateAsync({ moduleId: group.moduleId, title: topicTitle.trim() });
                          setExpandedPhases(prev => ({ ...prev, [phase]: true }));
                          navigate(`/subjects/${subjectId}?topic=${newTopic.data._id}`);
                        } catch (err) { }
                      }
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-all shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expandedPhases[phase] && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="space-y-0.5 mt-1 overflow-hidden"
                  >
                    {group.topics.length === 0 && (
                      <button
                        onClick={async () => {
                          const topicTitle = await showPrompt({
                            title: 'New Topic',
                            message: 'Enter new topic title:',
                            placeholder: 'e.g. Binary Search',
                            confirmText: 'Create',
                          });
                          if (topicTitle && topicTitle.trim()) {
                            try {
                              const newTopic = await createTopicMutation.mutateAsync({ moduleId: group.moduleId, title: topicTitle.trim() });
                              navigate(`/subjects/${subjectId}?topic=${newTopic.data._id}`);
                            } catch (err) { }
                          }
                        }}
                        className="w-full mx-3 py-3 flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add first topic...
                      </button>
                    )}
                    {group.topics.map((topic) => {
                      const isActive = activeTopic?.id === topic.id;
                      const colorClass = subject.color || 'bg-primary';
                      const textClass = colorClass.replace('bg-', 'text-');

                      return (
                        <div
                          key={topic.id}
                          className={`group/topic w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${isActive ? `bg-muted ${textClass} font-semibold` : 'hover:bg-muted text-foreground'
                            }`}
                          onClick={() => handleSelectTopic(topic)}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={(e) => handleToggleTopicCompleteInSidebar(topic, e)}
                              className="shrink-0 hover:scale-110 transition-transform p-0.5"
                            >
                              {topic.completed ? (
                                <CheckCircle2 className={`h-3.5 w-3.5 ${isActive ? textClass : 'text-green-500'}`} />
                              ) : (
                                <Circle className={`h-3.5 w-3.5 ${isActive ? textClass : 'text-muted-foreground hover:text-foreground'}`} />
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <p className={`text-[13px] leading-snug truncate ${isActive ? '' : topic.completed ? 'text-muted-foreground line-through opacity-75' : 'font-medium'}`}>
                                {topic.title}
                              </p>
                            </div>
                          </div>
                          <div className={`flex items-center gap-1 transition-opacity ${topic.isStarred ? 'opacity-100' : 'opacity-0 group-hover/topic:opacity-100'}`}>
                            <button
                              onClick={(e) => handleToggleTopicStarInSidebar(topic, e)}
                              className={`p-1 rounded transition-colors ${topic.isStarred ? 'text-yellow-500 hover:text-yellow-600 hover:bg-yellow-500/10' : 'text-muted-foreground hover:text-yellow-500 hover:bg-yellow-500/10'}`}
                              title={topic.isStarred ? "Remove Star" : "Star Topic (Important)"}
                            >
                              <Star className="h-3 w-3" fill={topic.isStarred ? "currentColor" : "none"} />
                            </button>
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                const newTopicTitle = await showPrompt({
                                  title: 'Rename Topic',
                                  message: 'Enter new topic title:',
                                  defaultValue: topic.title,
                                  confirmText: 'Rename',
                                });
                                if (newTopicTitle && newTopicTitle.trim() && newTopicTitle.trim() !== topic.title) {
                                  await renameTopicMutation.mutateAsync({ topicId: topic.id, newTitle: newTopicTitle.trim() });
                                }
                              }}
                              className="p-1 hover:bg-primary/10 rounded text-muted-foreground hover:text-primary transition-colors"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          {Object.keys(groupedTopics).length > 0 && (
            <div className="mt-2 mb-4 flex flex-col gap-1.5">
              <button
                onClick={() => setIsBulkImportOpen(true)}
                className="w-full py-1.5 flex items-center justify-center gap-1.5 rounded bg-muted border border-border text-[11px] font-semibold text-foreground hover:bg-muted/80 transition-all shadow-sm"
              >
                <UploadCloud className="h-3.5 w-3.5" /> Paste & Import Syllabus
              </button>
              <button
                onClick={async () => {
                  const phaseName = await showPrompt({
                    title: 'New Phase',
                    message: 'Enter new phase name:',
                    placeholder: 'e.g. Advanced Topics',
                    confirmText: 'Create',
                  });
                  if (phaseName && phaseName.trim()) {
                    try {
                      await createPhaseMutation.mutateAsync(phaseName.trim());
                      setExpandedPhases(prev => ({ ...prev, [phaseName.trim()]: true }));
                    } catch (err) { }
                  }
                }}
                className="w-full py-1.5 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-border text-[11px] font-medium text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Phase
              </button>
            </div>
          )}
        </div>
      </div>

      {document.getElementById('sidebar-top-action-portal') && createPortal(
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`p-2 rounded-xl transition-all flex items-center justify-center ${
            isSidebarOpen 
              ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 scale-105' 
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
          }`}
          title={isSidebarOpen ? "Close Phases Sidebar" : "Open Phases Sidebar"}
        >
          <PanelLeft className="h-5 w-5" />
        </button>,
        document.getElementById('sidebar-top-action-portal')!
      )}

      <div className="flex-1 flex flex-col bg-background h-full overflow-hidden relative">
        {!editedTopic ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4 p-6 text-center">
            <div className="w-16 h-16 rounded bg-muted text-muted-foreground flex items-center justify-center mb-1 border border-border">
              <UploadCloud className="h-8 w-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                {subject.topics.length === 0 ? `Set up "${subject.name}" Syllabus` : 'Select a Topic'}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-md leading-relaxed">
                {subject.topics.length === 0 
                  ? 'Paste your roadmap or syllabus text to auto-generate all phases & topics, or create custom phases manually.'
                  : 'Select a topic from the left sidebar to view notes, code snippets, and resources.'}
              </p>
            </div>

            {subject.topics.length === 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-3 mt-4 w-full max-w-sm">
                <button
                  onClick={() => setIsBulkImportOpen(true)}
                  className="w-full sm:w-auto flex-1 py-3 px-5 flex items-center justify-center gap-2 rounded bg-foreground hover:bg-foreground/90 text-background text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer"
                >
                  <UploadCloud className="h-4 w-4" /> Paste & Import Syllabus
                </button>
                <button
                  onClick={async () => {
                    const phaseName = await showPrompt({
                      title: 'Create Phase',
                      message: 'Enter phase name (e.g., Basics, Advanced):',
                      placeholder: 'Basics',
                      confirmText: 'Create',
                    });
                    if (phaseName && phaseName.trim()) {
                      try {
                        await createPhaseMutation.mutateAsync(phaseName.trim());
                        setExpandedPhases(prev => ({ ...prev, [phaseName.trim()]: true }));
                        setIsSidebarOpen(true);
                        toast.success(`Phase "${phaseName.trim()}" created!`);
                      } catch (err) {
                        toast.error("Failed to create phase");
                      }
                    }
                  }}
                  className="w-full sm:w-auto py-3 px-4 flex items-center justify-center gap-2 rounded border border-border bg-card hover:bg-muted text-xs font-semibold uppercase tracking-wider text-foreground transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-foreground" /> Create Phase
                </button>
              </div>
            ) : (
              !isSidebarOpen && (
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="mt-2 py-2.5 px-4 rounded-xl bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border border-border"
                >
                  <PanelLeft className="h-4 w-4 text-primary" /> Open Phases Sidebar
                </button>
              )
            )}
          </div>
        ) : (
          <>
            <div className="absolute inset-0 z-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

            {document.getElementById('navbar-left-portal') && createPortal(
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`md:hidden px-2.5 py-1.5 rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSidebarOpen 
                    ? 'bg-foreground text-background border border-foreground shadow-sm' 
                    : 'bg-card hover:bg-muted text-muted-foreground hover:text-foreground border border-border shadow-sm'
                }`}
                title={isSidebarOpen ? "Hide Phases Sidebar" : "Show All Phases & Topics"}
              >
                <PanelLeft className="h-3.5 w-3.5" />
                <span className="font-semibold text-foreground">Phases</span>
              </button>,
              document.getElementById('navbar-left-portal')!
            )}

            {document.getElementById('navbar-center-portal') && createPortal(
              <div className="hidden sm:flex flex-col items-center justify-center animate-in fade-in slide-in-from-top-4 duration-300 w-full max-w-md mx-auto">
                <input
                  className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-widest mb-0.5 bg-transparent border-none focus:outline-none hover:bg-primary/10 focus:bg-primary/10 rounded px-2 py-0.5 text-center transition-colors w-full"
                  value={editedTopic.phase || ''}
                  onChange={(e) => setEditedTopic({ ...editedTopic, phase: e.target.value })}
                  placeholder="UNCATEGORIZED (EDIT PHASE)"
                />
                <input
                  className="text-sm sm:text-base font-medium text-foreground w-full text-center bg-transparent border-none focus:outline-none hover:bg-white/5 focus:bg-white/5 rounded px-2 py-0.5 transition-colors truncate"
                  value={editedTopic.title}
                  onChange={(e) => setEditedTopic({ ...editedTopic, title: e.target.value })}
                  placeholder="Topic Title"
                />
              </div>,
              document.getElementById('navbar-center-portal')!
            )}

            {document.getElementById('navbar-actions-portal') && createPortal(
              <>
                {/* Previous / Next Topic Header Switcher (Desktop only; on mobile it is in the floating dock) */}
                {subject?.topics && subject.topics.length > 1 && (
                  <div className="hidden md:flex items-center gap-1 bg-card/90 backdrop-blur-md border border-border rounded-xl p-1 shadow-sm">
                    <button
                      onClick={() => navigateToTopic(prevTopic)}
                      disabled={!prevTopic}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-25 disabled:pointer-events-none transition-all flex items-center gap-1 cursor-pointer"
                      title={prevTopic ? `Previous: ${prevTopic.title}` : "First topic"}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </button>
                    <span className="text-[11px] font-bold text-muted-foreground px-2 select-none border-x border-border/60">
                      {currentTopicIndex >= 0 ? `${currentTopicIndex + 1} / ${subject.topics.length}` : ''}
                    </span>
                    <button
                      onClick={() => navigateToTopic(nextTopic)}
                      disabled={!nextTopic}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-25 disabled:pointer-events-none transition-all flex items-center gap-1 cursor-pointer"
                      title={nextTopic ? `Next: ${nextTopic.title}` : "Last topic"}
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Quiz Me Button */}
                <button
                  onClick={() => setIsQuizOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold text-xs transition-all shadow-sm border bg-card hover:bg-muted border-border text-foreground hover:border-primary/40 cursor-pointer shrink-0"
                  title="Test yourself with 5 AI MCQs on this topic"
                >
                  <Brain className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="hidden sm:inline">Quiz Me</span>
                </button>

                {/* Star Button */}
                <button
                  onClick={async () => {
                    const newStatus = !editedTopic.isStarred;
                    // Update local state immediately for instant UI feedback
                    setEditedTopic(prev => prev ? { ...prev, isStarred: newStatus } : prev);
                    setActiveTopic(prev => prev ? { ...prev, isStarred: newStatus } : prev);
                    try {
                      // Direct API call for ONLY isStarred — avoids auto-save race condition
                      await api.patch(`/topics/${editedTopic.id}`, { isStarred: newStatus });
                      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
                      queryClient.invalidateQueries({ queryKey: ['starred-topics'] });
                      if (newStatus) toast.success('Topic marked as important!', { icon: '⭐' });
                      else toast('Topic removed from important.', { icon: '☆' });
                    } catch (err) {
                      // Revert on failure
                      setEditedTopic(prev => prev ? { ...prev, isStarred: !newStatus } : prev);
                      setActiveTopic(prev => prev ? { ...prev, isStarred: !newStatus } : prev);
                      toast.error("Failed to update star status");
                    }
                  }}
                  className={`flex items-center justify-center h-8 w-8 rounded-xl transition-all shadow-sm border cursor-pointer shrink-0 ${
                    editedTopic.isStarred 
                      ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/25' 
                      : 'bg-card hover:bg-muted border-border text-muted-foreground hover:text-yellow-500'
                  }`}
                  title={editedTopic.isStarred ? "Remove Star" : "Star Topic (Important)"}
                >
                  <Star className="h-4 w-4" fill={editedTopic.isStarred ? "currentColor" : "none"} />
                </button>

                {/* Mark Done / Done Button */}
                <button
                  onClick={handleToggleComplete}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold text-xs transition-all shadow-sm border cursor-pointer shrink-0 ${
                    editedTopic.completed 
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 shadow-emerald-500/10' 
                      : 'bg-card hover:bg-muted border-border text-foreground hover:border-primary/40'
                  }`}
                  title={editedTopic.completed ? "Mark as Incomplete" : "Mark as Completed"}
                >
                  {editedTopic.completed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                  <span className="hidden sm:inline">{editedTopic.completed ? 'Done' : 'Mark Done'}</span>
                </button>

                <button
                  onClick={handleDeleteTopic}
                  className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/30 font-medium text-xs transition-colors shadow-sm shrink-0"
                  title="Delete Topic"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>

                <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground px-1 h-8">
                  {isSaving ? (
                    <><div className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-primary border-t-transparent" /> <span className="hidden sm:inline">Saving...</span></>
                  ) : lastSaved ? (
                    <><CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> <span className="hidden sm:inline">Saved</span></>
                  ) : null}
                </div>
              </>,
              document.getElementById('navbar-actions-portal')!
            )}

            {/* Main Content Area Wrapper */}
            <div className="absolute inset-0 z-10 flex flex-row">
              <div className="flex-1 flex flex-col relative min-w-0">
                {/* Floating Navigation & Tab Dock - now scoped to main content */}
                <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 sm:gap-1.5 bg-card/95 backdrop-blur-xl border border-border/80 rounded-2xl p-1 sm:p-1.5 shadow-2xl shadow-black/40 max-w-[calc(100vw-24px)]">
                  {/* Previous Topic Button */}
                  <button
                    onClick={() => navigateToTopic(prevTopic)}
                    disabled={!prevTopic}
                    className="px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1 text-foreground hover:bg-muted disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer border border-transparent hover:border-border/60 shrink-0"
                    title={prevTopic ? `Previous: ${prevTopic.title}` : "First topic"}
                  >
                    <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Prev</span>
                  </button>

                  <div className="h-4 w-px bg-border/80 mx-0.5" />

                  {/* Content Tabs */}
                  <button
                    className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1 sm:gap-1.5 transition-all ${activeTab === 'notes' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'}`}
                    onClick={() => setActiveTab('notes')}
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Notes
                  </button>
                  <button
                    className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1 sm:gap-1.5 transition-all ${activeTab === 'code' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'}`}
                    onClick={() => setActiveTab('code')}
                  >
                    <Code2 className="h-3.5 w-3.5" /> Code
                  </button>
                  <button
                    className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-xl flex items-center gap-1 sm:gap-1.5 transition-all ${activeTab === 'resources' ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'}`}
                    onClick={() => setActiveTab('resources')}
                  >
                    <LinkIcon className="h-3.5 w-3.5" /> Links
                  </button>

                  <div className="h-4 w-px bg-border/80 mx-0.5" />

                  {/* Next Topic Button */}
                  <button
                    onClick={() => navigateToTopic(nextTopic)}
                    disabled={!nextTopic}
                    className="px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1 text-foreground hover:bg-muted disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer border border-transparent hover:border-border/60 shrink-0"
                    title={nextTopic ? `Next: ${nextTopic.title}` : "Last topic"}
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                </div>

                <div ref={mainContentRef} className="flex-1 overflow-y-auto custom-scrollbar pb-24 md:pb-28 px-1 sm:px-3 md:px-6 flex justify-center">
                  <div className="w-full max-w-[1500px] min-h-full flex flex-col pt-2">
                    {activeTab === 'notes' && (
                      <div className="flex-1 flex flex-col pt-2 md:pt-4 max-w-[1500px] mx-auto w-full px-0 md:px-2">
                    <div className="topic-notebook">
                      <header className="notebook-heading">
                        <span>{editedTopic.phase || subject.name}</span>
                        <h2>{editedTopic.title}</h2>
                      </header>
                      <ReactQuill
                        ref={reactQuillRef}
                        key={editedTopic.id}
                        theme="snow"
                        placeholder="Start writing your notes…"
                        value={editedTopic.notes || ''}
                        onChange={(content) => setEditedTopic({ ...editedTopic, notes: content })}
                        modules={quillModules}
                        className="flex-1 flex flex-col h-full"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'code' && (
<<<<<<< HEAD
                  <div className="flex-1 flex flex-col pt-2 md:pt-3 max-w-[1500px] mx-auto w-full px-0 md:px-2 pb-16">
                    <div className="flex flex-col bg-card border border-border/40 rounded-2xl shadow-sm overflow-hidden h-[calc(100dvh-11rem)] min-h-[420px]">
=======
                  <div className="flex-1 flex flex-col pt-2 md:pt-4 max-w-[1500px] mx-auto w-full px-0 md:px-2">
                    <div className="topic-code-panel flex flex-col bg-card border border-border rounded-2xl overflow-hidden">
>>>>>>> d5b5e4b9712d4406d0e2c27fa7f90fe858a156d9
                      <div className="flex items-center bg-muted border-b border-border px-3 md:px-4">
                        <div className="hidden sm:flex gap-2 mr-4 shrink-0">
                          <div className="w-3 h-3 rounded-full bg-[#ff5f56] shadow-sm border border-black/10"></div>
                          <div className="w-3 h-3 rounded-full bg-[#ffbd2e] shadow-sm border border-black/10"></div>
                          <div className="w-3 h-3 rounded-full bg-[#27c93f] shadow-sm border border-black/10"></div>
                        </div>

                        <div className="flex items-center overflow-x-auto custom-scrollbar pt-2 flex-1">
                          {(editedTopic.codeFiles || []).map((file, idx) => (
                            <div
                              key={idx}
                              className={`group relative flex items-center gap-2 px-3 md:px-5 py-2 cursor-pointer transition-all border-b-2 shrink-0 ${activeFileIndex === idx
                                ? 'border-primary text-foreground bg-primary/5 font-semibold'
                                : 'border-transparent text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                                }`}
                              onClick={() => setActiveFileIndex(idx)}
                            >
                              <FileCode className={`h-4 w-4 ${activeFileIndex === idx ? 'text-primary' : 'text-muted-foreground/70'}`} />
                              <span
                                className="text-xs md:text-sm tracking-wide cursor-text"
                                onDoubleClick={async (e) => {
                                  e.stopPropagation();
                                  const newName = await showPrompt({
                                    title: 'Rename File',
                                    message: 'Enter a new file name:',
                                    defaultValue: file.name,
                                    confirmText: 'Rename',
                                  });
                                  if (newName && newName.trim() !== "" && newName !== file.name) {
                                    const newFiles = [...(editedTopic.codeFiles || [])];
                                    newFiles[idx] = { ...file, name: newName.trim() };
                                    setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                                  }
                                }}
                              >
                                {file.name}
                              </span>
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  const newName = await showPrompt({
                                    title: 'Rename File',
                                    message: 'Enter a new file name:',
                                    defaultValue: file.name,
                                    confirmText: 'Rename',
                                  });
                                  if (newName && newName.trim() !== "" && newName !== file.name) {
                                    const newFiles = [...(editedTopic.codeFiles || [])];
                                    newFiles[idx] = { ...file, name: newName.trim() };
                                    setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                                  }
                                }}
                                className={`p-0.5 rounded-md transition-all ml-1 ${activeFileIndex === idx ? 'hover:bg-primary/20 text-foreground/50 hover:text-foreground' : 'opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground'
                                  }`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {(editedTopic.codeFiles || []).length > 1 && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const newFiles = [...(editedTopic.codeFiles || [])];
                                    newFiles.splice(idx, 1);
                                    setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                                    if (activeFileIndex >= newFiles.length) {
                                      setActiveFileIndex(Math.max(0, newFiles.length - 1));
                                    }
                                  }}
                                  className={`p-0.5 rounded-md transition-all ml-1 ${activeFileIndex === idx ? 'hover:bg-primary/20 text-foreground/50 hover:text-foreground' : 'opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground'
                                    }`}
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          ))}

                          <button
                            className="px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 ml-2 rounded-lg hover:bg-muted/50 transition-colors shrink-0"
                            onClick={async () => {
                              const name = await showPrompt({
                                title: 'New File',
                                message: 'Enter file name (e.g., utils.js):',
                                defaultValue: `File${(editedTopic.codeFiles?.length || 0) + 1}.js`,
                                confirmText: 'Create',
                              });
                              if (name && name.trim()) {
                                const newFiles = [...(editedTopic.codeFiles || [])];
                                newFiles.push({ name: name.trim(), content: '' });
                                setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                                setActiveFileIndex(newFiles.length - 1);
                              }
                            }}
                          >
                            <Plus className="h-4 w-4" />
                            <span className="font-medium text-xs">Add File</span>
                          </button>

                          <button
                            onClick={running ? () => { activeRun.current?.abort(); setRunning(false); setCodeOutput([{type:"log",text:"Execution stopped."}]); } : runCurrentCode}
                            className="ml-auto px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 transition-colors shrink-0"
                            title="Run Python, JavaScript, or HTML"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>{running ? 'Stop' : 'Run'}</span>
                          </button>
                        </div>
                      </div>

<<<<<<< HEAD
                      <div className="flex-1 min-h-0 relative flex flex-col md:flex-row bg-slate-100 dark:bg-[#1e1e1e] overflow-hidden">
                        <div className="flex-1 min-w-0 min-h-0 relative">
                          <Editor
                            key={`${editedTopic?.id || 'topic'}-${activeFileIndex}-${isMobile ? 'mobile' : 'desktop'}-${theme}`}
                            height="100%"
                            language={getLanguageFromFileName(editedTopic.codeFiles?.[activeFileIndex]?.name || '')}
                            theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                            value={editedTopic.codeFiles?.[activeFileIndex]?.content || ''}
                            onChange={(val) => {
                              const newFiles = [...(editedTopic.codeFiles || [])];
                              if (newFiles[activeFileIndex]) {
                                newFiles[activeFileIndex].content = val || '';
                                setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                              }
                            }}
                            beforeMount={(monaco) => {
                              monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true });
                              monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true });
                            }}
                            onMount={(editor) => {
                              editor.setScrollPosition({ scrollTop: 0 });
                              setTimeout(() => editor.layout(), 50);
                              if (isMobile) {
                                const container = editor.getDomNode();
                                if (container) {
                                  const textarea = container.querySelector('textarea');
                                  if (textarea) {
                                    textarea.setAttribute('readonly', 'true');
                                    textarea.setAttribute('inputmode', 'none');
                                    textarea.addEventListener('focus', () => { textarea.blur(); });
                                  }
                                }
                              }
                            }}
                            options={{
                              readOnly: isMobile,
                              domReadOnly: isMobile,
                              fontSize: 14,
                              fontFamily: '"Fira Code", "Fira Mono", Consolas, Menlo, Monaco, "Courier New", monospace',
                              minimap: { enabled: false },
                              scrollBeyondLastLine: false,
                              wordWrap: 'on',
                              automaticLayout: true,
                              padding: { top: 16, bottom: 40 },
                              tabSize: 2,
                              smoothScrolling: true,
                              cursorBlinking: 'smooth',
                              formatOnPaste: true,
                              renderValidationDecorations: 'off',
                              fixedOverflowWidgets: true,
                            }}
                          />
                        </div>

                        {isOutputOpen && (
                          <div className="w-full md:w-[340px] lg:w-[400px] h-52 md:h-full border-t md:border-t-0 md:border-l border-border bg-zinc-950 text-zinc-100 flex flex-col shrink-0 overflow-hidden">
                            <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-800 shrink-0">
                              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                                {htmlPreview !== null ? 'Live HTML Preview' : 'Console Output'}
                              </div>
                              <button
                                onClick={() => setIsOutputOpen(false)}
                                className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition-colors"
                                title="Close Output"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="flex-1 overflow-auto p-3">
                              {htmlPreview !== null ? (
                                <iframe
                                  title="HTML Preview"
                                  sandbox="allow-scripts"
                                  srcDoc={htmlPreview}
                                  className="w-full h-full min-h-[200px] bg-white rounded border border-zinc-800"
                                />
                              ) : (
                                <div className="font-mono text-xs space-y-1">
                                  {codeOutput.map((line, idx) => (
                                    <div key={idx} className={line.type === 'error' ? 'text-red-400' : 'text-emerald-300'}>
                                      {line.text}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
=======
                        {isOutputOpen && (
                          <div className="topic-console">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                                {htmlPreview !== null ? 'Live HTML Preview' : 'Console Output'}
                              </div>
                              <button
                                onClick={() => setIsOutputOpen(false)}
                                className="text-zinc-400 hover:text-white p-1"
                                title="Close Output"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {htmlPreview !== null ? (
                              <iframe
                                title="HTML Preview"
                                sandbox="allow-scripts"
                                srcDoc={htmlPreview}
                                className="w-full h-40 bg-white rounded border border-zinc-800"
                              />
                            ) : (
                              <div role="log" aria-live="polite" className="font-mono text-sm whitespace-pre-wrap break-words">
                                {codeOutput.map((line, idx) => (
                                  <div key={idx} className={line.type === 'error' ? 'text-red-400' : 'text-emerald-300'}>
                                    {line.text}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      <div className="topic-code-editor">
                        <Editor
                          key={`${editedTopic?.id || 'topic'}-${activeFileIndex}-${isMobile ? 'mobile' : 'desktop'}-${theme}`}
                          height="100%"
                          language={getLanguageFromFileName(editedTopic.codeFiles?.[activeFileIndex]?.name || '')}
                          theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                          value={editedTopic.codeFiles?.[activeFileIndex]?.content || ''}
                          onChange={(val) => {
                            const newFiles = [...(editedTopic.codeFiles || [])];
                            if (newFiles[activeFileIndex]) {
                              newFiles[activeFileIndex] = { ...newFiles[activeFileIndex], content: val || '' };
                              setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                            }
                          }}
                          beforeMount={(monaco) => {
                            monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true });
                            monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: true });
                          }}
                          onMount={(editor) => {
                            editor.setScrollPosition({ scrollTop: 0 });
                            setTimeout(() => editor.layout(), 50);
                            if (isMobile) {
                              const container = editor.getDomNode();
                              if (container) {
                                const textarea = container.querySelector('textarea');
                                if (textarea) {
                                  textarea.setAttribute('readonly', 'true');
                                  textarea.setAttribute('inputmode', 'none');
                                  textarea.addEventListener('focus', () => { textarea.blur(); });
                                }
                              }
                            }
                          }}
                          options={{
                            readOnly: false,
                            domReadOnly: isMobile,
                            fontSize: 14,
                            fontFamily: '"Fira Code", "Fira Mono", Consolas, Menlo, Monaco, "Courier New", monospace',
                            minimap: { enabled: false },
                            scrollBeyondLastLine: false,
                            wordWrap: 'on',
                            automaticLayout: true,
                            padding: { top: 16, bottom: 120 },
                            tabSize: 2,
                            smoothScrolling: true,
                            cursorBlinking: 'smooth',
                            formatOnPaste: true,
                            renderValidationDecorations: 'off',
                            fixedOverflowWidgets: true,
                          }}
                        />


>>>>>>> d5b5e4b9712d4406d0e2c27fa7f90fe858a156d9
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'resources' && (
                  <div className="flex-1 flex flex-col gap-4 pt-2 md:pt-4 px-0 md:px-4">
                    <div className="space-y-3 bg-card border border-border rounded-xl p-4 md:p-6 shadow-sm">
                      <header className="notebook-links-heading"><LinkIcon size={18}/><h3>Reference links</h3></header>
                      <div className="space-y-3">
                        {(editedTopic.references || []).map((ref, idx) => (
                          <div
                            key={idx}
                            className="group relative flex items-center gap-2 bg-background border border-border rounded-xl p-1.5 shadow-sm transition-all focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary/50 hover:border-primary/30"
                          >
                            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-muted text-muted-foreground shrink-0 ml-1">
                              <LinkIcon className="h-4 w-4" />
                            </div>
                            <input
                              type="url"
                              className="flex-1 bg-transparent text-sm text-foreground focus:outline-none px-2 placeholder:text-muted-foreground/50"
                              placeholder="Paste a helpful URL here..."
                              value={ref}
                              onChange={e => updateResource(idx, e.target.value)}
                            />

                            <div className="flex items-center gap-1 pr-1 opacity-60 group-hover:opacity-100 transition-opacity">
                              {ref.trim() && (
                                <button
                                  onClick={() => window.open(ref, '_blank', 'noopener,noreferrer')}
                                  className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                onClick={() => removeResource(idx)}
                                className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={addResource}
                        className="w-full mt-4 py-3 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm font-medium text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all"
                      >
                        <Plus className="h-4 w-4" /> Add Another Resource
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            </div>
              {/* AI Chat Widget (Handles both inline and floating rendering internally) */}
              {editedTopic && (
                <AiChatWidget 
                  topicId={editedTopic.id} 
                  topicTitle={editedTopic.title}
                  phaseName={editedTopic.phase}
                  subjectName={subject?.name}
                  inline={!isSidebarOpen && !isMobile} 
                  onInsertNotes={handleInsertAiNotes}
                />
              )}
            </div>
          </>
        )}
      </div>

      {/* Bulk Syllabus Import Modal */}
      <BulkImportModal
        isOpen={isBulkImportOpen}
        onClose={() => setIsBulkImportOpen(false)}
        onImport={async (text) => {
          await bulkImportSyllabusMutation.mutateAsync(text);
        }}
        isLoading={bulkImportSyllabusMutation.isPending}
        subjectName={subject?.name}
      />

      {/* Topic Active Recall Quiz Modal */}
      {editedTopic && (
        <TopicQuizModal
          isOpen={isQuizOpen}
          onClose={() => setIsQuizOpen(false)}
          topicTitle={editedTopic.title}
          subjectName={subject?.name}
          notes={editedTopic.notes}
        />
      )}
    </div>
  );
}