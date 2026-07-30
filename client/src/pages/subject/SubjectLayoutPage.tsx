import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'react-hot-toast';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, BookOpen, Code2, Link as LinkIcon, Save, X, PanelLeftClose, PanelLeft, ChevronUp, ChevronDown, ChevronRight, FileCode, Plus, Trash2, ExternalLink, FolderOpen } from 'lucide-react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useSubjectData, type TopicData } from './useSubjectData';
import { Button } from '@/components/ui';

const THEME_COLORS = [
  '#ffffff', '#f87171', '#fb923c', '#fbbf24', '#a3e635', '#4ade80', '#34d399', '#2dd4bf', '#38bdf8', '#818cf8', '#c084fc', '#f472b6',
  '#94a3b8', '#dc2626', '#ea580c', '#d97706', '#65a30d', '#16a34a', '#059669', '#0d9488', '#0284c7', '#4f46e5', '#9333ea', '#e11d48',
  '#000000', '#7f1d1d', '#7c2d12', '#78350f', '#3f6212', '#14532d', '#064e3b', '#134e4a', '#0c4a6e', '#312e81', '#581c87', '#881337'
];

// Quill Editor Toolbar Configuration
const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline'],
    [{ 'color': THEME_COLORS }, { 'background': THEME_COLORS }],
    [{ 'align': [] }],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['image']
  ],
};

export default function SubjectLayoutPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const { 
    subject, 
    isLoading, 
    isError, 
    error, 
    updateTopicMutation, 
    createPhaseMutation, 
    deletePhaseMutation,
    updatePhaseMutation,
    updatePhaseOrderMutation,
    createTopicMutation, 
    updateTopicOrderMutation,
    deleteSubjectMutation, 
    deleteTopicMutation 
  } = useSubjectData(subjectId);
  
  // URL can contain ?topic=xxx, or we default to the first topic
  const searchParams = new URLSearchParams(location.search);
  const topicId = searchParams.get('topic');

  const [activeTopic, setActiveTopic] = useState<TopicData | null>(null);
  const [editedTopic, setEditedTopic] = useState<TopicData | null>(null);
  const [activeTab, setActiveTab] = useState<'notes' | 'code' | 'resources'>('notes');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({});
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Refs for safe auto-save — prevent data loss on topic switch
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editedTopicRef = useRef<TopicData | null>(null);
  const activeTopicRef = useRef<TopicData | null>(null);

  // Keep refs in sync with state
  useEffect(() => { editedTopicRef.current = editedTopic; }, [editedTopic]);
  useEffect(() => { activeTopicRef.current = activeTopic; }, [activeTopic]);

  // Immediately save the current topic data (used before switching topics)
  const saveImmediately = useCallback(async () => {
    // Clear any pending auto-save timer
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const currentEdited = editedTopicRef.current;
    const currentActive = activeTopicRef.current;
    if (!currentEdited || !currentActive) return;
    if (JSON.stringify(currentEdited) === JSON.stringify(currentActive)) return;
    
    try {
      await updateTopicMutation.mutateAsync(currentEdited);
      setLastSaved(new Date());
    } catch (err) {
      toast.error("Failed to save changes");
    }
  }, [updateTopicMutation]);

  // Warn user before closing tab/browser with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const current = editedTopicRef.current;
      const active = activeTopicRef.current;
      if (current && active && JSON.stringify(current) !== JSON.stringify(active)) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Auto-save effect with debounce
  useEffect(() => {
    if (!editedTopic || !activeTopic) return;
    
    // Don't auto-save if identical
    if (JSON.stringify(editedTopic) === JSON.stringify(activeTopic)) return;
    
    setIsSaving(true);

    // Clear any existing timer
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(async () => {
      saveTimerRef.current = null;
      // Re-read from ref to get the latest edits at save time
      const latestEdited = editedTopicRef.current;
      if (!latestEdited) return;
      
      setActiveTopic(latestEdited); // Sync active topic so it doesn't re-trigger
      try {
        await updateTopicMutation.mutateAsync(latestEdited);
      } catch(err) {
        toast.error("Auto-save failed");
      }
      setIsSaving(false);
      setLastSaved(new Date());
    }, 1500);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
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
        setActiveTopic(targetTopic);
        
        // Initialize codeFiles if empty
        const topicToEdit = { ...targetTopic };
        if (!topicToEdit.codeFiles || topicToEdit.codeFiles.length === 0) {
          topicToEdit.codeFiles = [
            { name: 'main.js', content: '' }
          ];
        }
        
        setEditedTopic(topicToEdit);
        setActiveFileIndex(0);
        
        // Auto-expand the phase that contains this topic
        const phase = targetTopic.phase || 'General Topics';
        setExpandedPhases(prev => ({ ...prev, [phase]: true }));
      }
    }
  }, [topicId, subject, subjectId, navigate]);

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading subject...</div>;
  }

  if (isError || !subject) {
    return <div className="p-8 text-center text-red-500">Failed to load subject: {(error as any)?.message}</div>;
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

  const handleSelectTopic = async (t: TopicData) => {
    // Save current topic IMMEDIATELY before switching — prevents data loss
    await saveImmediately();
    navigate(`/subjects/${subjectId}?topic=${t.id}`);
    setActiveTab('notes');
  };

  const handleToggleComplete = async () => {
    if (editedTopic) {
      const newStatus = !editedTopic.completed;
      const updatedTopic = { ...editedTopic, completed: newStatus };
      
      setEditedTopic(updatedTopic);
      setActiveTopic(updatedTopic);
      
      try {
        await updateTopicMutation.mutateAsync(updatedTopic);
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

  const handleDeletePhase = async (phaseId: string, phaseName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete Phase "${phaseName}" and all its topics? This cannot be undone.`)) {
      try {
        await deletePhaseMutation.mutateAsync(phaseId);
      } catch (err) {
        // Handled by onError
      }
    }
  };

  const handleMovePhase = async (phaseId: string, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    if (!subject) return;
    const index = subject.phases.findIndex(p => p.id === phaseId);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= subject.phases.length) return;
    
    const curr = subject.phases[index];
    const target = subject.phases[targetIndex];
    
    try {
      await Promise.all([
        updatePhaseOrderMutation.mutateAsync({ id: curr.id, order: targetIndex }),
        updatePhaseOrderMutation.mutateAsync({ id: target.id, order: index })
      ]);
      toast.success('Phases reordered');
    } catch(err) {
      toast.error('Failed to reorder phase');
    }
  };

  const handleMoveTopic = async (topic: TopicData, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    if (!subject) return;
    const phaseTopics = subject.topics.filter(t => t.moduleId === topic.moduleId);
    const index = phaseTopics.findIndex(t => t.id === topic.id);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= phaseTopics.length) return;
    
    const targetTopic = phaseTopics[targetIndex];
    
    try {
      await Promise.all([
        updateTopicOrderMutation.mutateAsync({ id: topic.id, order: targetIndex }),
        updateTopicOrderMutation.mutateAsync({ id: targetTopic.id, order: index })
      ]);
      toast.success('Topics reordered');
    } catch(err) {
      toast.error('Failed to reorder topic');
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
    <div className="flex h-screen w-full bg-background overflow-hidden">
      
      {/* SIDEBAR */}
      <div 
        className={`${
          isSidebarOpen ? 'translate-x-0 w-80' : '-translate-x-full w-0'
        } transition-all duration-300 ease-in-out bg-card border-r border-border flex flex-col z-20 shrink-0 relative overflow-hidden`}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group truncate min-w-0"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform shrink-0" />
            <span className="truncate">{subject.name}</span>
          </button>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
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
              <p className="text-xs text-muted-foreground mb-6 max-w-[200px]">
                Create your first phase to start organizing topics for this subject.
              </p>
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
                className="px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Create First Phase
              </button>
            </div>
          )}

          {Object.entries(groupedTopics).map(([phase, group], phaseIdx) => (
            <div 
              key={phase} 
              className="mb-4"
            >
              <div 
                className="w-full flex items-center justify-between px-3 py-2 sticky top-0 bg-background z-10 group rounded-lg"
              >
                <button 
                  onClick={() => setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }))}
                  className="flex-1 flex items-center gap-2 hover:text-foreground text-left min-w-0"
                >
                  {expandedPhases[phase] ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors truncate">
                    {phase}
                  </h3>
                </button>

                {/* Phase Actions */}
                <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const topicTitle = prompt("Enter new topic title:");
                      if (topicTitle && topicTitle.trim()) {
                        try {
                          const res = await createTopicMutation.mutateAsync({ moduleId: group.moduleId, title: topicTitle.trim() });
                          const createdId = res?._id || res?.data?._id || res?.data?.data?._id;
                          setExpandedPhases(prev => ({ ...prev, [phase]: true }));
                          toast.success(`Topic "${topicTitle.trim()}" created!`);
                          if (createdId) {
                            navigate(`/subjects/${subjectId}?topic=${createdId}`);
                          }
                        } catch(err) {
                          toast.error("Failed to create topic");
                        }
                      }
                    }}
                    className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
                    title="Add topic to phase"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleMovePhase(group.moduleId, 'up', e)}
                    className="hidden sm:inline-flex p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
                    title="Move Phase Up"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleMovePhase(group.moduleId, 'down', e)}
                    className="hidden sm:inline-flex p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
                    title="Move Phase Down"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {/* Phase Delete Button - HIDDEN ON MOBILE */}
                  <button
                    onClick={(e) => handleDeletePhase(group.moduleId, phase, e)}
                    className="hidden sm:inline-flex p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                    title="Delete Phase"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
                            const res = await createTopicMutation.mutateAsync({ moduleId: group.moduleId, title: topicTitle.trim() });
                            const createdId = res?._id || res?.data?._id || res?.data?.data?._id;
                            toast.success(`Topic "${topicTitle.trim()}" created!`);
                            if (createdId) {
                              navigate(`/subjects/${subjectId}?topic=${createdId}`);
                            }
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
                    const colorClass = subject.color || 'bg-primary';
                    const textClass = colorClass.replace('bg-', 'text-');
                    
                    return (
                      <div
                        key={topic.id}
                        onClick={() => handleSelectTopic(topic)}
                        className={`group w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                          isActive 
                            ? `bg-muted ${textClass} font-semibold`
                            : 'hover:bg-muted text-foreground'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="shrink-0">
                            {topic.completed ? (
                              <CheckCircle2 className={`h-4 w-4 ${isActive ? textClass : 'text-green-500'}`} />
                            ) : (
                              <Circle className={`h-4 w-4 ${isActive ? textClass : 'text-muted-foreground'}`} />
                            )}
                          </div>
                          <p className={`text-sm leading-snug truncate ${isActive ? '' : topic.completed ? 'text-muted-foreground' : 'font-medium'}`}>
                            {topic.title}
                          </p>
                        </div>

                        {/* Topic Action Controls - Delete HIDDEN ON MOBILE */}
                        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                          <button
                            onClick={(e) => handleMoveTopic(topic, 'up', e)}
                            className="hidden sm:inline-flex p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded transition-colors"
                            title="Move Topic Up"
                          >
                            <ChevronUp className="h-3 w-3" />
                          </button>
                          <button
                            onClick={(e) => handleMoveTopic(topic, 'down', e)}
                            className="hidden sm:inline-flex p-1 hover:bg-muted text-muted-foreground hover:text-foreground rounded transition-colors"
                            title="Move Topic Down"
                          >
                            <ChevronDown className="h-3 w-3" />
                          </button>
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (confirm(`Are you sure you want to delete topic "${topic.title}"?`)) {
                                try {
                                  await deleteTopicMutation.mutateAsync(topic.id);
                                  if (activeTopic?.id === topic.id) {
                                    navigate(`/subjects/${subjectId}`, { replace: true });
                                  }
                                } catch(err) {
                                  // Handled by onError
                                }
                              }
                            }}
                            className="hidden sm:inline-flex p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                            title="Delete Topic"
                          >
                            <Trash2 className="h-3 w-3" />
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
              className="w-full py-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-border text-xs font-medium text-muted-foreground hover:border-primary/50 hover:text-primary transition-all mt-4"
            >
              <Plus className="h-4 w-4" /> Add New Phase
            </button>
          )}
        </div>
      </div>

      {/* RIGHT WORKSPACE AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Subtle grid background pattern */}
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

        {!editedTopic ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 z-10">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 shadow-sm border border-border/50">
              <BookOpen className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No Topic Selected</h2>
            <p className="text-sm text-muted-foreground max-w-sm">Select a topic from the sidebar or create a new one to start writing notes, code, and resources.</p>
          </div>
        ) : (
          <>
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
                <button 
                  onClick={handleToggleComplete}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-colors shadow-sm border ${editedTopic.completed ? 'bg-green-500/10 border-green-500/20 text-green-500 hover:bg-green-500/20' : 'bg-background hover:bg-muted border-border text-muted-foreground hover:text-foreground'}`}
                >
                  {editedTopic.completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {editedTopic.completed ? 'Done' : 'Mark Done'}
                </button>
                
                {/* Delete Topic Button - HIDDEN ON MOBILE */}
                <button 
                  onClick={handleDeleteTopic}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/30 font-medium text-xs transition-colors shadow-sm shrink-0"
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
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center bg-card border border-border rounded-xl p-1 shadow-sm">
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
            <div className="absolute inset-0 z-10 overflow-y-auto custom-scrollbar pb-28 px-2 sm:px-4 flex justify-center">
              <div className="w-full max-w-5xl min-h-full flex flex-col pt-2">
                {activeTab === 'notes' && (
                  <div className="flex-1 flex flex-col pt-2 sm:pt-4 max-w-5xl mx-auto w-full px-1 sm:px-4">
                    {/* Notes Editor Card: overflow-visible allows position:sticky on toolbar to stick cleanly! */}
                    <div className="flex-1 bg-card border border-border rounded-xl shadow-sm min-h-[60vh] flex flex-col relative [&_.ql-toolbar]:sticky [&_.ql-toolbar]:top-0 [&_.ql-toolbar]:z-30 [&_.ql-toolbar]:bg-card [&_.ql-toolbar]:border-none [&_.ql-toolbar]:border-b-0 [&_.ql-toolbar]:px-2 sm:[&_.ql-toolbar]:px-4 [&_.ql-toolbar]:py-3 [&_.ql-toolbar]:flex [&_.ql-toolbar]:flex-wrap [&_.ql-toolbar]:justify-start [&_.ql-toolbar]:gap-1.5 [&_.ql-toolbar]:items-center [&_.ql-toolbar]:rounded-t-xl [&_.ql-container]:!border-none [&_.ql-editor]:text-foreground [&_.ql-editor]:text-[16px] [&_.ql-editor]:leading-[1.8] [&_.ql-editor]:!px-6 sm:[&_.ql-editor]:!px-12 md:[&_.ql-editor]:!px-16 lg:[&_.ql-editor]:!px-20 [&_.ql-editor]:!py-8 sm:[&_.ql-editor]:!py-12 [&_.ql-editor]:min-h-[500px]">
                      <ReactQuill 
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
                  <div className="flex-1 flex flex-col pt-2 sm:pt-4 max-w-5xl mx-auto w-full px-1 sm:px-4">
                    <div className="flex flex-col bg-card border border-border rounded-xl shadow-sm overflow-hidden min-h-[60vh]">
                      
                      {/* Window Header / File Tabs */}
                      <div className="flex items-center bg-muted border-b border-border px-3 sm:px-4">
                        {/* Window Controls */}
                        <div className="flex gap-1.5 sm:gap-2 mr-3 sm:mr-6 shrink-0">
                          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ff5f56] shadow-xs border border-black/10"></div>
                          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ffbd2e] shadow-xs border border-black/10"></div>
                          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#27c93f] shadow-xs border border-black/10"></div>
                        </div>
                        
                        {/* Tabs */}
                        <div className="flex items-center overflow-x-auto custom-scrollbar pt-2">
                          {(editedTopic.codeFiles || []).map((file, idx) => (
                            <div 
                              key={idx} 
                              className={`group relative flex items-center gap-2 px-3 sm:px-5 py-2.5 cursor-pointer transition-all border-b-2 shrink-0 ${
                                activeFileIndex === idx 
                                  ? 'border-primary text-foreground bg-primary/5' 
                                  : 'border-transparent text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                              }`} 
                              onClick={() => setActiveFileIndex(idx)}
                            >
                              <FileCode className={`h-4 w-4 ${activeFileIndex === idx ? 'text-primary' : 'text-muted-foreground/70'}`} />
                              <span className="text-xs sm:text-sm font-medium tracking-wide">{file.name}</span>
                              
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
                                  className={`hidden sm:inline-flex p-0.5 rounded-md transition-all ml-1 ${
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
                            className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5 ml-2 rounded-lg hover:bg-muted/50 transition-colors shrink-0"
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
                            <span className="font-medium inline">Add File</span>
                          </button>
                        </div>
                      </div>

                      {/* Editor Area */}
                      <div className="flex-1 relative flex flex-col group bg-[#0d1117] overflow-x-auto">
                        {/* Fake Line Numbers Background */}
                        <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-12 bg-[#161b22] border-r border-border/10 z-0 pointer-events-none flex flex-col items-center py-6">
                          {Array.from({length: 25}).map((_, i) => (
                            <div key={i} className="text-[#484f58] text-[10px] sm:text-xs font-mono h-[26px] leading-[26px]">{i + 1}</div>
                          ))}
                        </div>
                        
                        <textarea 
                          className="flex-1 w-full h-full min-h-[500px] py-6 pr-4 sm:pr-6 pl-10 sm:pl-16 bg-transparent text-[#e6edf3] font-mono text-xs sm:text-[15px] leading-[26px] resize-none focus:outline-none z-10 relative custom-scrollbar selection:bg-[#264f78]"
                          placeholder="// Paste or write your code here..."
                          value={editedTopic.codeFiles?.[activeFileIndex]?.content || ''}
                          onChange={e => {
                            const newFiles = [...(editedTopic.codeFiles || [])];
                            if (newFiles[activeFileIndex]) {
                              newFiles[activeFileIndex].content = e.target.value;
                              setEditedTopic({ ...editedTopic, codeFiles: newFiles });
                            }
                          }}
                          spellCheck={false}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'resources' && (
                  <div className="flex-1 flex flex-col gap-4 pt-2 sm:pt-4 px-1 sm:px-4">
                    <div className="space-y-3 bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
                      <h3 className="text-sm font-semibold mb-4">Learning Resources</h3>
                      <div className="space-y-3">
                        {(editedTopic.references || []).map((ref, idx) => (
                          <div 
                            key={idx} 
                            className="group relative flex items-center gap-2 bg-background border border-border rounded-xl p-1.5 shadow-xs transition-all focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary/50 hover:border-primary/30"
                          >
                            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-muted text-muted-foreground shrink-0 ml-1">
                              <LinkIcon className="h-4 w-4" />
                            </div>
                            <input 
                              type="url"
                              className="flex-1 bg-transparent text-xs sm:text-sm text-foreground focus:outline-none px-2 placeholder:text-muted-foreground/50 min-w-0"
                              placeholder="Paste a helpful URL here..."
                              value={ref}
                              onChange={e => updateResource(idx, e.target.value)}
                            />
                            
                            <div className="flex items-center gap-1 pr-1 transition-opacity shrink-0">
                              {ref.trim() && (
                                <button 
                                  onClick={() => window.open(ref, '_blank', 'noopener,noreferrer')}
                                  className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground"
                                  title="Open Link"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </button>
                              )}
                              {/* Remove Resource Button - HIDDEN ON MOBILE */}
                              <button 
                                onClick={() => removeResource(idx)}
                                className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-red-400"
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

    </div>
  );
}
