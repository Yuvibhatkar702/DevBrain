import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../lib/api';

export interface TopicCodeFile {
  name: string;
  content: string;
}

export interface TopicData {
  id: string;
  phase: string;
  moduleId: string;
  title: string;
  completed: boolean;
  notes?: string;
  codeFiles?: TopicCodeFile[];
  references?: string[];
  order?: number;
}

export interface PhaseData {
  id: string;
  name: string;
  order?: number;
}

export interface SubjectData {
  id: string;
  name: string;
  color: string;
  iconType: string;
  phases: PhaseData[];
  topics: TopicData[];
}

export function useSubjectData(subjectId: string | undefined) {
  const queryClient = useQueryClient();

  const { data: subject, isLoading, isError, error } = useQuery<SubjectData>({
    queryKey: ['subject-full', subjectId],
    queryFn: async () => {
      if (!subjectId) throw new Error('No subject ID');
      
      const techRes = await api.get(`/technologies/${subjectId}`);
      const tech = techRes.data;
      
      const modulesRes = await api.get(`/modules/technology/${subjectId}`);
      const modules = modulesRes.data;
      
      const topicsPromises = modules.map((m: any) => api.get(`/topics/module/${m._id}`));
      const topicsRes = await Promise.all(topicsPromises);
      
      const topics = topicsRes.flatMap(res => res.data);
      
      const mappedTopics: TopicData[] = topics.map((t: any) => ({
        id: t._id,
        phase: modules.find((m: any) => m._id === t.module)?.title || 'General Topics',
        moduleId: t.module,
        title: t.title,
        completed: t.isCompleted,
        notes: t.content,
        codeFiles: t.codeExamples,
        references: t.resources,
        order: t.order || 0
      }));

      // Sort topics by order
      mappedTopics.sort((a, b) => (a.order || 0) - (b.order || 0));

      const mappedPhases: PhaseData[] = modules.map((m: any) => ({ id: m._id, name: m.title, order: m.order || 0 }));
      mappedPhases.sort((a, b) => (a.order || 0) - (b.order || 0));
      
      return {
        id: tech._id,
        name: tech.name,
        color: tech.color || 'bg-indigo-600',
        iconType: tech.icon || 'folder',
        phases: mappedPhases,
        topics: mappedTopics
      };
    },
    enabled: !!subjectId
  });

  const updateTopicMutation = useMutation({
    mutationFn: async (topic: TopicData) => {
      const payload = {
        title: topic.title,
        isCompleted: topic.completed,
        content: topic.notes,
        codeExamples: topic.codeFiles,
        resources: topic.references,
        order: topic.order
      };
      const res = await api.patch(`/topics/${topic.id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  const createPhaseMutation = useMutation({
    mutationFn: async (phaseName: string) => {
      const nextOrder = (subject?.phases.length || 0) + 1;
      const payload = { title: phaseName, order: nextOrder };
      const res = await api.post(`/modules/technology/${subjectId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  const deletePhaseMutation = useMutation({
    mutationFn: async (moduleId: string) => {
      const res = await api.delete(`/modules/${moduleId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      toast.success('Phase deleted successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete phase');
    }
  });

  const updatePhaseOrderMutation = useMutation({
    mutationFn: async ({ id, order }: { id: string, order: number }) => {
      const res = await api.patch(`/modules/${id}`, { order });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to reorder phase');
    }
  });

  const updatePhaseMutation = useMutation({
    mutationFn: async ({ moduleId, data }: { moduleId: string, data: any }) => {
      const res = await api.patch(`/modules/${moduleId}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  const updateTopicOrderMutation = useMutation({
    mutationFn: async ({ id, order }: { id: string, order: number }) => {
      const res = await api.patch(`/topics/${id}`, { order });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to reorder topic');
    }
  });

  const createTopicMutation = useMutation({
    mutationFn: async ({ moduleId, title }: { moduleId: string, title: string }) => {
      const topicsInPhase = subject?.topics.filter(t => t.moduleId === moduleId) || [];
      const nextOrder = topicsInPhase.length + 1;
      const payload = { title, isCompleted: false, order: nextOrder };
      const res = await api.post(`/topics/module/${moduleId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  const navigate = useNavigate();

  const deleteSubjectMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete(`/technologies/${subjectId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject deleted successfully');
      navigate('/');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete subject');
    }
  });

  const deleteTopicMutation = useMutation({
    mutationFn: async (topicId: string) => {
      const res = await api.delete(`/topics/${topicId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      toast.success('Topic deleted successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete topic');
    }
  });

  return {
    subject,
    isLoading,
    isError,
    error,
    updateTopicMutation,
    createPhaseMutation,
    deletePhaseMutation,
    updatePhaseMutation,
    updatePhaseOrderMutation,
    updateTopicOrderMutation,
    createTopicMutation,
    deleteSubjectMutation,
    deleteTopicMutation
  };
}
