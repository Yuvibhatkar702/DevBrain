import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'react-hot-toast';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Circle, BookOpen, Code2, Link as LinkIcon, Save, X, PanelLeftClose, PanelLeft, ChevronDown, ChevronRight, FileCode, Plus, Trash2, ExternalLink, FolderOpen, Sparkles, Zap, Pencil, Database, Globe, Terminal, Cpu, Network, FolderGit2 } from 'lucide-react';
import ReactQuill, { Quill } from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import ResizeModule from '@botom/quill-resize-module';

import api from '@/lib/api';

// Some plugins or build tools require Quill globally
if (typeof window !== 'undefined') {
  (window as any).Quill = Quill;
}
Quill.register('modules/resize', ResizeModule);
import Editor, { loader } from '@monaco-editor/react';
import { useSubjectData, type TopicData } from './useSubjectData';
import { Button } from '@/components/ui';

// Helper for uploading image to backend
const uploadImageToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);
  try {
    const response: any = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.url;
  } catch (error) {
    console.error('Image upload failed', error);
    toast.error('Failed to upload image');
    return '';
  }
};

// Configure Monaco Editor loader to load VS Code assets safely
loader.config({
  paths: {
    vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs',
  },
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

// Quill Editor Toolbar Configuration
const quillModules = {
  resize: {
    locale: {},
    showSize: true,
    toolbar: {
      alignTools: true,
      sizeTools: true,
    },
    onSelect: (element: HTMLElement) => {
      activeImageNode = element;
    },
    onImageUpload: async (file: File) => {
      const toastId = toast.loading('Uploading pasted image...');
      const url = await uploadImageToCloudinary(file);
      toast.dismiss(toastId);
      return url || false;
    }
  },
  toolbar: {
    container: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': THEME_COLORS }, { 'background': THEME_COLORS }],
      [{ 'align': [] }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['image', 'deleteImage']
    ],
    handlers: {
      image: function(this: any) {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();
        
        input.onchange = async () => {
          if (input.files && input.files[0]) {
            const file = input.files[0];
            input.value = ''; // Prevent duplicate triggers in some browsers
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
      deleteImage: function(this: any) {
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

  const { subject, isLoading, isError, error, updateTopicMutation, createPhaseMutation, createTopicMutation, deleteSubjectMutation, deleteTopicMutation, deletePhaseMutation, renameSubjectMutation, renamePhaseMutation, renameTopicMutation, seedPresetSyllabusMutation } = useSubjectData(subjectId);
  
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // URL can contain ?topic=xxx, or we default to the first topic
  const searchParams = new URLSearchParams(location.search);
  const topicId = searchParams.get('topic');

  const [activeTopic, setActiveTopic] = useState<TopicData | null>(null);
  const [editedTopic, setEditedTopic] = useState<TopicData | null>(null);
  const [activeTab, setActiveTab] = useState<'notes'|'code'|'resources'>('notes');
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({});
  
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const editedTopicRef = useRef<TopicData | null>(null);
  const activeTopicRef = useRef<TopicData | null>(null);
  const reactQuillRef = useRef<ReactQuill>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  }, [activeTab, editedTopic?.id]);

  useEffect(() => {
    editedTopicRef.current = editedTopic;
  }, [editedTopic]);

  useEffect(() => {
    if (reactQuillRef.current) {
      (window as any).QuillInstance = reactQuillRef.current.getEditor();
    }
  }, [editedTopic, activeTab]);

  useEffect(() => {
    activeTopicRef.current = activeTopic;
  }, [activeTopic]);

  // Immediately flush & save unsaved changes for the current topic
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

  // Auto-save timer effect
  useEffect(() => {
    if (!editedTopic || !activeTopic) return;
    
    // Don't auto-save if identical
    if (JSON.stringify(editedTopic) === JSON.stringify(activeTopic)) return;
    
    setIsSaving(true);
    const timeoutId = setTimeout(async () => {
      setActiveTopic(editedTopic); // Sync active topic so it doesn't re-trigger
      try {
        await updateTopicMutation.mutateAsync(editedTopic);
      } catch(err) {
        toast.error("Auto-save failed");
      }
      setIsSaving(false);
      setLastSaved(new Date());
    }, 1500);

    return () => clearTimeout(timeoutId);
  }, [editedTopic, activeTopic]);


  useEffect(() => {
    if (subject) {
      let targetTopic = subject.topics.find(t => t.id === topicId);
      if (!targetTopic) {
        setActiveTopic(null);
        setEditedTopic(null);
        if (subject.topics.length > 0) {
          targetTopic = subject.topics[0];
          navigate(`/subjects/${subjectId}?topic=${targetTopic.id}`, { replace: true });
        }
        return;
      }

      if (targetTopic && (!activeTopic || activeTopic.id !== targetTopic.id)) {
        const topicToEdit = { ...targetTopic };
        if (!topicToEdit.codeFiles || topicToEdit.codeFiles.length === 0) {
          topicToEdit.codeFiles = [
            { name: 'main.js', content: '' }
          ];
        }
        
        setActiveTopic(targetTopic);
        setEditedTopic(topicToEdit);
        editedTopicRef.current = topicToEdit;
        activeTopicRef.current = targetTopic;
        setActiveFileIndex(0);
        
        // Auto-expand the phase that contains this topic
        const phase = targetTopic.phase || 'General Topics';
        setExpandedPhases(prev => ({ ...prev, [phase]: true }));
      }
    }
  }, [topicId, subject, subjectId, navigate]);

  const handleSelectTopic = async (t: TopicData) => {
    if (activeTopic && t.id === activeTopic.id) {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
      return;
    }
    
    // Auto-save current topic before leaving
    await flushPendingSave();
    
    navigate(`/subjects/${subjectId}?topic=${t.id}`);
    setActiveTab('notes');
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading subject...</div>;
  }

  if (!subject) {
    return <div className="p-8 text-center text-muted-foreground">Subject not found.</div>;
  }

  // Group topics by phase for the sidebar
  const groupedTopics = subject.phases.reduce((acc, phase) => {
    acc[phase.name] = { topics: [], moduleId: phase.id };
    return acc;
  }, {} as Record<string, { topics: TopicData[], moduleId: string }>);

  // Distribute topics into phases
  subject.topics.forEach(topic => {
    const phaseName = topic.phase || 'General Topics';
    if (!groupedTopics[phaseName]) {
      groupedTopics[phaseName] = { topics: [], moduleId: topic.moduleId };
    }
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
      if (newStatus) {
        toast.success(`"${t.title}" marked as done!`);
      } else {
        toast(`"${t.title}" marked as incomplete.`, { icon: '⏪' });
      }
    } catch (err) {
      toast.error("Failed to update status");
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
        if (newStatus) {
          toast.success('Topic marked as done!');
        } else {
          toast('Topic marked as incomplete.', { icon: '⏪' });
        }
      } catch(err) {
        toast.error("Failed to update status");
      }
    }
  };

  const handleDeleteTopic = async () => {
    if (activeTopic) {
      if (confirm(`Are you sure you want to delete the topic "${activeTopic.title}"? This cannot be undone.`)) {
        try {
          await deleteTopicMutation.mutateAsync(activeTopic.id);
          // Navigate to clean the URL query param
          navigate(`/subjects/${subjectId}`, { replace: true });
        } catch (err) {
          // Handled by onError
        }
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

  return (
    <div className="flex flex-1 h-full w-full bg-background overflow-hidden border-t border-border">
      
      {/* Left Sidebar (Master) */}
      <div 
        className={`w-full md:w-1/3 md:min-w-[280px] md:max-w-[360px] border-r border-border flex flex-col bg-background shrink-0 absolute md:relative inset-y-0 left-0 z-30 md:z-auto transition-all duration-300 ease-in-out ${
          isSidebarOpen 
            ? 'translate-x-0 opacity-100 pointer-events-auto' 
            : '-translate-x-full opacity-0 pointer-events-none md:-ml-[360px] md:w-0 border-none'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button 
              onClick={() => navigate('/')} 
              className="p-2 -ml-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-foreground truncate" title={subject.name}>{subject.name}</h2>
                <button
                  onClick={async () => {
                    const newName = prompt("Enter new subject name:", subject.name);
                    if (newName && newName.trim() && newName.trim() !== subject.name) {
                      await renameSubjectMutation.mutateAsync(newName.trim());
                    }
                  }}
                  className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0"
                  title="Rename Subject"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={async () => {
                    if (confirm(`Are you sure you want to delete "${subject.name}" and all its contents? This cannot be undone.`)) {
                      try {
                        await deleteSubjectMutation.mutateAsync();
                      } catch (err) {
                        // Handled by onError
                      }
                    }
                  }}
                  className="hidden md:inline-flex p-1 rounded text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                  title="Delete Subject"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                <span>{subject.topics.filter(t => t.completed).length} / {subject.topics.length} Completed</span>
                <span className="font-semibold text-foreground">
                  {subject.topics.length > 0
                    ? Math.round((subject.topics.filter(t => t.completed).length / subject.topics.length) * 100)
                    : 0}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    subject.topics.length > 0 && subject.topics.filter(t => t.completed).length === subject.topics.length
                      ? 'bg-emerald-500'
                      : 'bg-primary'
                  }`}
                  style={{
                    width: `${
                      subject.topics.length > 0
                        ? Math.round((subject.topics.filter(t => t.completed).length / subject.topics.length) * 100)
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 -mr-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors shrink-0"
            title="Hide Sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>
        
        {/* Topic List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 flex flex-col">
          {/* Empty state when no phases/modules exist */}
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
                  onClick={() => setIsImportModalOpen(true)}
                  className="w-full py-2.5 px-3 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all shadow-sm"
                >
                  <Zap className="h-4 w-4 fill-white" /> Import Ready-Made Syllabus
                </button>
                <button
                  onClick={async () => {
                    const phaseName = prompt("Enter phase name (e.g., Basics, Advanced):");
                    if (phaseName && phaseName.trim()) {
                      try {
                        await createPhaseMutation.mutateAsync(phaseName.trim());
                        setExpandedPhases(prev => ({ ...prev, [phaseName.trim()]: true }));
                        toast.success(`Phase "${phaseName.trim()}" created!`);
                      } catch(err) {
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
              <div 
                className="w-full flex items-center justify-between px-3 py-2 sticky top-0 bg-background z-10 group"
              >
                <button 
                  onClick={() => setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }))}
                  className="flex-1 flex items-center gap-2 hover:text-foreground text-left"
                >
                  {expandedPhases[phase] ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors">
                    {phase}
                  </h3>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const newPhaseName = prompt("Enter new phase name:", phase);
                      if (newPhaseName && newPhaseName.trim() && newPhaseName.trim() !== phase) {
                        await renamePhaseMutation.mutateAsync({ moduleId: group.moduleId, newTitle: newPhaseName.trim() });
                      }
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-primary/10 rounded text-muted-foreground hover:text-primary transition-all shrink-0"
                    title="Rename phase"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (confirm(`Are you sure you want to delete the phase "${phase}" and ALL its topics? This cannot be undone.`)) {
                        try {
                          await deletePhaseMutation.mutateAsync(group.moduleId);
                        } catch (err) {
                          // Handled by onError
                        }
                      }
                    }}
                    className="hidden md:inline-flex p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded text-red-400 hover:text-red-500 transition-all shrink-0"
                    title="Delete phase and all its topics"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const topicTitle = prompt("Enter new topic title:");
                      if (topicTitle && topicTitle.trim()) {
                        try {
                          const newTopic = await createTopicMutation.mutateAsync({ moduleId: group.moduleId, title: topicTitle.trim() });
                          setExpandedPhases(prev => ({ ...prev, [phase]: true }));
                          navigate(`/subjects/${subjectId}?topic=${newTopic.data._id}`);
                        } catch(err) {
                          toast.error("Failed to create topic");
                        }
                      }
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-all shrink-0"
                    title="Add topic to phase"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {expandedPhases[phase] && (
                <div className="space-y-0.5 mt-1">
                  {group.topics.length === 0 && (
                    <button
                      onClick={async () => {
                        const topicTitle = prompt("Enter new topic title:");
                        if (topicTitle && topicTitle.trim()) {
                          try {
                            const newTopic = await createTopicMutation.mutateAsync({ moduleId: group.moduleId, title: topicTitle.trim() });
                            navigate(`/subjects/${subjectId}?topic=${newTopic.data._id}`);
                          } catch(err) {
                            toast.error("Failed to create topic");
                          }
                        }
                      }}
                      className="w-full mx-3 py-3 flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add first topic...
                    </button>
                  )}
                  {group.topics.map((topic) => {
                    const isActive = activeTopic?.id === topic.id;
                    
                    // Safe color handling
                    const colorClass = subject.color || 'bg-primary';
                    const textClass = colorClass.replace('bg-', 'text-');
                    
                    return (
                      <div 
                        key={topic.id}
                        className={`group/topic w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                          isActive 
                            ? `bg-muted ${textClass} font-semibold`
                            : 'hover:bg-muted text-foreground'
                        }`}
                        onClick={() => handleSelectTopic(topic)}
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={(e) => handleToggleTopicCompleteInSidebar(topic, e)}
                            className="mt-0.5 shrink-0 hover:scale-110 transition-transform p-0.5"
                            title={topic.completed ? "Mark topic as incomplete" : "Mark topic as done"}
                          >
                            {topic.completed ? (
                              <CheckCircle2 className={`h-4 w-4 ${isActive ? textClass : 'text-green-500'}`} />
                            ) : (
                              <Circle className={`h-4 w-4 ${isActive ? textClass : 'text-muted-foreground hover:text-foreground'}`} />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm leading-snug truncate ${isActive ? '' : topic.completed ? 'text-muted-foreground line-through opacity-75' : 'font-medium'}`}>
                              {topic.title}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover/topic:opacity-100 transition-opacity">
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              const newTopicTitle = prompt("Enter new topic title:", topic.title);
                              if (newTopicTitle && newTopicTitle.trim() && newTopicTitle.trim() !== topic.title) {
                                await renameTopicMutation.mutateAsync({ topicId: topic.id, newTitle: newTopicTitle.trim() });
                              }
                            }}
                            className="p-1 hover:bg-primary/10 rounded text-muted-foreground hover:text-primary transition-colors"
                            title="Rename topic"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          
          {Object.keys(groupedTopics).length > 0 && (
            <button
              onClick={async () => {
                const phaseName = prompt("Enter new phase name:");
                if (phaseName && phaseName.trim()) {
                  try {
                    await createPhaseMutation.mutateAsync(phaseName.trim());
                    setExpandedPhases(prev => ({ ...prev, [phaseName.trim()]: true }));
                  } catch(err) {
                    toast.error("Failed to create phase");
                  }
                }
              }}
              className="w-full mt-2 mb-6 py-2 flex items-center justify-center gap-2 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all"
            >
              <Plus className="h-3.5 w-3.5" /> Add New Phase
            </button>
          )}
        </div>
      </div>

      {/* Right Content Area (Detail) */}
      <div className="flex-1 flex flex-col bg-background h-full overflow-hidden relative">
        {!editedTopic ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4 p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <BookOpen className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                {subject.topics.length === 0 ? 'No Phases or Topics Yet' : 'Select a Topic'}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                {subject.topics.length === 0 
                  ? 'Import a complete ready-made syllabus (MySQL, Node.js, React) or create custom phases.' 
                  : 'Select a topic from the left sidebar to view notes, code snippets, and resources.'}
              </p>
              {subject.topics.length === 0 && (
                <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => setIsImportModalOpen(true)}
                    className="py-2.5 px-5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all shadow-md hover:shadow-lg"
                  >
                    <Zap className="h-4 w-4 fill-white" /> ⚡ Import Ready-Made Syllabus
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Excalidraw-style Canvas UI */}
            
            {/* Subtle dot pattern background */}
            <div className="absolute inset-0 z-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

            {/* Top-Left: Menu Toggle (Portaled to Navbar) */}
            {!isSidebarOpen && document.getElementById('navbar-left-portal') && createPortal(
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 mr-2 bg-background rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border border-border shadow-sm"
                title="Show Sidebar"
              >
                <PanelLeft className="h-4 w-4" />
              </button>,
              document.getElementById('navbar-left-portal')!
            )}

            {/* Top-Center: Topic Title (Portaled to Navbar) */}
            {document.getElementById('navbar-center-portal') && createPortal(
              <div className="flex flex-col items-center justify-center animate-in fade-in slide-in-from-top-4 duration-300 w-full max-w-md mx-auto">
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

            {/* Actions (Portaled to Navbar) */}
            {document.getElementById('navbar-actions-portal') && createPortal(
              <>
                {/* Mobile View: Show Topic Name with completion toggle */}
                <button 
                  onClick={handleToggleComplete}
                  className={`flex md:hidden items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold text-xs transition-colors shadow-sm border max-w-[140px] xs:max-w-[180px] ${editedTopic.completed ? 'bg-green-500/10 border-green-500/20 text-green-500 hover:bg-green-500/20' : 'bg-background hover:bg-muted border-border text-foreground'}`}
                  title={`Topic: ${editedTopic.title} (Tap to toggle status)`}
                >
                  {editedTopic.completed ? <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" /> : <Circle className="h-4 w-4 text-muted-foreground shrink-0" />}
                  <span className="truncate">{editedTopic.title}</span>
                </button>

                {/* Desktop View: Regular Done / Mark Done button */}
                <button 
                  onClick={handleToggleComplete}
                  className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-colors shadow-sm border ${editedTopic.completed ? 'bg-green-500/10 border-green-500/20 text-green-500 hover:bg-green-500/20' : 'bg-background hover:bg-muted border-border text-muted-foreground hover:text-foreground'}`}
                >
                  {editedTopic.completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {editedTopic.completed ? 'Done' : 'Mark Done'}
                </button>
                
                <button 
                  onClick={handleDeleteTopic}
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/30 font-medium text-xs transition-colors shadow-sm shrink-0"
                  title="Delete Topic"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Topic
                </button>
                
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-2 h-8">
                  {isSaving ? (
                    <><div className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-primary border-t-transparent" /> Saving...</>
                  ) : lastSaved ? (
                    <><CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> Saved</>
                  ) : null}
                </div>
              </>,
              document.getElementById('navbar-actions-portal')!
            )}

            {/* Bottom-Center: Tabs (View Switcher) */}
            <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center bg-card border border-border rounded-xl p-1 shadow-sm">
              <button 
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors ${activeTab === 'notes' ? 'bg-muted text-foreground shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'}`}
                onClick={() => setActiveTab('notes')}
              >
                <BookOpen className="h-3.5 w-3.5" /> Notes
              </button>
              <button 
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors ${activeTab === 'code' ? 'bg-muted text-foreground shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'}`}
                onClick={() => setActiveTab('code')}
              >
                <Code2 className="h-3.5 w-3.5" /> Code
              </button>
              <button 
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors ${activeTab === 'resources' ? 'bg-muted text-foreground shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'}`}
                onClick={() => setActiveTab('resources')}
              >
                <LinkIcon className="h-3.5 w-3.5" /> Links
              </button>
            </div>

            {/* MAIN CONTENT AREA */}
            <div ref={mainContentRef} className="absolute inset-0 z-10 overflow-y-auto custom-scrollbar pb-24 md:pb-28 px-1 sm:px-3 md:px-6 flex justify-center">
              <div className="w-full max-w-6xl min-h-full flex flex-col pt-2">
                {activeTab === 'notes' && (
                  <div className="flex-1 flex flex-col pt-2 md:pt-4 max-w-6xl mx-auto w-full px-0 md:px-2">
                    <div className="flex-1 bg-card border border-border rounded-xl shadow-sm min-h-[70vh] md:min-h-[80vh] flex flex-col relative [&_.ql-toolbar]:sticky [&_.ql-toolbar]:top-0 [&_.ql-toolbar]:z-20 [&_.ql-toolbar]:bg-muted/95 [&_.ql-toolbar]:backdrop-blur-sm [&_.ql-toolbar]:shadow-sm [&_.ql-toolbar]:!border-none [&_.ql-toolbar]:rounded-t-xl [&_.ql-toolbar]:px-2 md:[&_.ql-toolbar]:px-4 [&_.ql-toolbar]:py-2 md:[&_.ql-toolbar]:py-3 [&_.ql-toolbar]:flex [&_.ql-toolbar]:flex-wrap [&_.ql-toolbar]:justify-center [&_.ql-toolbar]:gap-1 md:[&_.ql-toolbar]:gap-2 [&_.ql-toolbar]:items-center [&_.ql-container]:!border-none [&_.ql-editor]:text-foreground [&_.ql-editor]:text-[15px] md:[&_.ql-editor]:text-[16px] [&_.ql-editor]:leading-relaxed [&_.ql-editor]:!px-4 sm:[&_.ql-editor]:!px-8 md:[&_.ql-editor]:!px-14 lg:[&_.ql-editor]:!px-20 [&_.ql-editor]:!py-6 md:[&_.ql-editor]:!py-10 [&_.ql-editor]:min-h-[500px] md:[&_.ql-editor]:min-h-[650px] lg:[&_.ql-editor]:min-h-[750px]">
                      <ReactQuill 
                        ref={reactQuillRef}
                        key={editedTopic.id}
                        theme="snow"
                        value={editedTopic.notes || ''} 
                        onChange={(content) => setEditedTopic({...editedTopic, notes: content})}
                        modules={quillModules}
                        className="flex-1 flex flex-col h-full"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'code' && (
                  <div className="flex-1 flex flex-col pt-2 md:pt-4 max-w-6xl mx-auto w-full px-0 md:px-2">
                    <div className="flex flex-col bg-card border border-border rounded-xl shadow-sm overflow-hidden min-h-[70vh] md:min-h-[80vh]">
                      
                      {/* Window Header / File Tabs */}
                      <div className="flex items-center bg-muted border-b border-border px-3 md:px-4">
                        {/* Window Controls */}
                        <div className="hidden sm:flex gap-2 mr-4 shrink-0">
                          <div className="w-3 h-3 rounded-full bg-[#ff5f56] shadow-sm border border-black/10"></div>
                          <div className="w-3 h-3 rounded-full bg-[#ffbd2e] shadow-sm border border-black/10"></div>
                          <div className="w-3 h-3 rounded-full bg-[#27c93f] shadow-sm border border-black/10"></div>
                        </div>
                        
                        {/* Tabs */}
                        <div className="flex items-center overflow-x-auto custom-scrollbar pt-2 flex-1">
                          {(editedTopic.codeFiles || []).map((file, idx) => (
                            <div 
                              key={idx} 
                              className={`group relative flex items-center gap-2 px-3 md:px-5 py-2 cursor-pointer transition-all border-b-2 shrink-0 ${
                                activeFileIndex === idx 
                                  ? 'border-primary text-foreground bg-primary/5 font-semibold' 
                                  : 'border-transparent text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                              }`} 
                              onClick={() => setActiveFileIndex(idx)}
                            >
                              <FileCode className={`h-4 w-4 ${activeFileIndex === idx ? 'text-primary' : 'text-muted-foreground/70'}`} />
                              <span 
                                className="text-xs md:text-sm tracking-wide cursor-text"
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  const newName = prompt("Rename file:", file.name);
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const newName = prompt("Rename file:", file.name);
                                  if (newName && newName.trim() !== "" && newName !== file.name) {
                                    const newFiles = [...(editedTopic.codeFiles || [])];
                                    newFiles[idx] = { ...file, name: newName.trim() };
                                    setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                                  }
                                }}
                                className={`p-0.5 rounded-md transition-all ml-1 ${
                                  activeFileIndex === idx 
                                    ? 'hover:bg-primary/20 text-foreground/50 hover:text-foreground' 
                                    : 'opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground'
                                }`}
                                title="Rename file"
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
                                  className={`p-0.5 rounded-md transition-all ml-1 ${
                                    activeFileIndex === idx 
                                      ? 'hover:bg-primary/20 text-foreground/50 hover:text-foreground' 
                                      : 'opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground'
                                  }`}
                                  title="Close file"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                          
                          <button 
                            className="px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 ml-2 rounded-lg hover:bg-muted/50 transition-colors shrink-0"
                            onClick={() => {
                              const name = prompt("Enter file name (e.g., utils.js)", `File${(editedTopic.codeFiles?.length || 0) + 1}.js`);
                              if (name) {
                                const newFiles = [...(editedTopic.codeFiles || [])];
                                newFiles.push({ name, content: '' });
                                setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                                setActiveFileIndex(newFiles.length - 1);
                              }
                            }}
                          >
                            <Plus className="h-4 w-4" /> 
                            <span className="font-medium text-xs">Add File</span>
                          </button>
                        </div>
                      </div>

                      {/* Monaco Code Editor (VS Code in Browser) */}
                      <div className="flex-1 relative flex flex-col bg-[#1e1e1e] overflow-hidden min-h-[500px] md:min-h-[650px] lg:min-h-[750px]">
                        <Editor
                          key={`${editedTopic?.id || 'topic'}-${activeFileIndex}-${isMobile ? 'mobile' : 'desktop'}`}
                          height="600px"
                          language={getLanguageFromFileName(editedTopic.codeFiles?.[activeFileIndex]?.name || '')}
                          theme="vs-dark"
                          value={editedTopic.codeFiles?.[activeFileIndex]?.content || ''}
                          onChange={(val) => {
                            const newFiles = [...(editedTopic.codeFiles || [])];
                            if (newFiles[activeFileIndex]) {
                              newFiles[activeFileIndex].content = val || '';
                              setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                            }
                          }}
                          beforeMount={(monaco) => {
                            monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
                              noSemanticValidation: true,
                              noSyntaxValidation: true,
                            });
                            monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
                              noSemanticValidation: true,
                              noSyntaxValidation: true,
                            });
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
                                  textarea.addEventListener('focus', () => {
                                    textarea.blur();
                                  });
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
                            padding: { top: 16, bottom: 16 },
                            tabSize: 2,
                            smoothScrolling: true,
                            cursorBlinking: 'smooth',
                            formatOnPaste: true,
                            renderValidationDecorations: 'off',
                            fixedOverflowWidgets: true,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'resources' && (
                  <div className="flex-1 flex flex-col gap-4 pt-2 md:pt-4 px-0 md:px-4">
                    <div className="space-y-3 bg-card border border-border rounded-xl p-4 md:p-6 shadow-sm">
                      <h3 className="text-sm font-semibold mb-4">Learning Resources</h3>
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
                                  title="Open Link"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </button>
                              )}
                              <button 
                                onClick={() => removeResource(idx)}
                                className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground"
                                title="Remove Link"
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
          </>
        )}
      </div>

      {/* Ready-Made Syllabus Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 relative">
            <button
              onClick={() => setIsImportModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                <Sparkles className="h-3.5 w-3.5" /> Template Store
              </div>
              <h2 className="text-xl font-bold text-foreground">Import Ready-Made Syllabus</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Select a syllabus below to populate this subject with notes, code examples, and resources.
              </p>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
              {/* MySQL */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('mysql');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-blue-500/50 bg-background hover:bg-blue-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      🐬 MySQL Database
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full font-mono">38 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      SQL Queries, Joins, Indexing, Transactions, ACID, Stored Procedures & Optimization.
                    </p>
                  </div>
                </div>
              </button>

              {/* Node.js */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('node');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-emerald-500/50 bg-background hover:bg-emerald-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                    <Code2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      🟢 Node.js & Express.js
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-mono">41 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Event Loop, Middleware, JWT, Microservices, Cluster, Streams & Architecture.
                    </p>
                  </div>
                </div>
              </button>

              {/* React.js */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('react');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-cyan-500/50 bg-background hover:bg-cyan-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500 group-hover:scale-110 transition-transform">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      ⚛️ React.js Frontend
                      <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full font-mono">31 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Virtual DOM, Hooks, Context API, Redux Toolkit & Custom Hooks.
                    </p>
                  </div>
                </div>
              </button>

              {/* Python */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('python');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-amber-500/50 bg-background hover:bg-amber-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 group-hover:scale-110 transition-transform">
                    <Code2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      🐍 Python Masterclass
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-mono">46 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Data Types, OOP, Decorators, Multithreading, FastAPI, Django, NumPy, Pandas & ML. Includes Comparison Tables!
                    </p>
                  </div>
                </div>
              </button>

              {/* OOP */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('oop');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-purple-500/50 bg-background hover:bg-purple-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500 group-hover:scale-110 transition-transform">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      🧩 Object-Oriented Programming (OOP)
                      <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full font-mono">12 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Four Pillars, Encapsulation, Abstraction, Polymorphism, SOLID Principles & Design Patterns.
                    </p>
                  </div>
                </div>
              </button>

              {/* OS */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('os');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-amber-500/50 bg-background hover:bg-amber-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 group-hover:scale-110 transition-transform">
                    <Terminal className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      💻 Operating System (OS)
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-mono">11 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Processes, CPU Scheduling, Deadlocks, Memory Paging, Virtual Memory & File Systems.
                    </p>
                  </div>
                </div>
              </button>

              {/* CN */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('cn');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-cyan-500/50 bg-background hover:bg-cyan-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500 group-hover:scale-110 transition-transform">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      🌐 Computer Networks (CN)
                      <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full font-mono">14 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      OSI & TCP/IP Models, IP Subnetting, TCP 3-Way Handshake, HTTP/S & Network Security.
                    </p>
                  </div>
                </div>
              </button>

              {/* Git */}
              <button
                disabled={seedPresetSyllabusMutation.isPending}
                onClick={async () => {
                  try {
                    await seedPresetSyllabusMutation.mutateAsync('git');
                    setIsImportModalOpen(false);
                  } catch (err) {}
                }}
                className="w-full text-left p-3.5 rounded-xl border border-border hover:border-orange-500/50 bg-background hover:bg-orange-500/5 transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500 group-hover:scale-110 transition-transform">
                    <FolderGit2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      🐙 Git & GitHub Masterclass
                      <span className="text-[10px] bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded-full font-mono">30 Modules</span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Branching, Merging, Rebase, Reset, Stashing, Pull Requests, GitHub Actions & Workflows.
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {seedPresetSyllabusMutation.isPending && (
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-primary py-2 animate-pulse">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                Importing full syllabus into database...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
