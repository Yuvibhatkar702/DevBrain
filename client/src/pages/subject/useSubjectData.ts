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
  isStarred?: boolean;
  notes?: string;
  codeFiles?: TopicCodeFile[];
  references?: string[];
}

export interface PhaseData {
  id: string;
  name: string;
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
      const res = await api.get(`/technologies/${subjectId}/full`);
      const subject = res.data;
      if (!subject || !Array.isArray(subject.phases) || !Array.isArray(subject.topics)) {
        throw new Error('Unexpected subject details response');
      }
      return subject;
    },
    enabled: !!subjectId,
    staleTime: 1000 * 60 * 5,
  });

  const updateTopicMutation = useMutation({
    mutationFn: async (topic: TopicData) => {
      const payload = {
        title: topic.title,
        isCompleted: topic.completed,
        isStarred: topic.isStarred,
        content: topic.notes,
        codeExamples: topic.codeFiles,
        resources: topic.references
      };
      const res = await api.patch(`/topics/${topic.id}`, payload);
      return { data: res.data, updatedTopic: topic };
    },
    onSuccess: ({ updatedTopic }) => {
      queryClient.setQueryData(['subject-full', subjectId], (old: SubjectData | undefined) => {
        if (!old) return old;
        return {
          ...old,
          topics: old.topics.map(t => t.id === updatedTopic.id ? { ...t, ...updatedTopic } : t)
        };
      });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
    }
  });

  const createPhaseMutation = useMutation({
    mutationFn: async (phaseName: string) => {
      const payload = { title: phaseName };
      const res = await api.post(`/modules/technology/${subjectId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  const createTopicMutation = useMutation({
    mutationFn: async ({ moduleId, title }: { moduleId: string, title: string }) => {
      const payload = { title, isCompleted: false };
      const res = await api.post(`/topics/module/${moduleId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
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
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Topic deleted successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete topic');
    }
  });

  const deletePhaseMutation = useMutation({
    mutationFn: async (moduleId: string) => {
      const res = await api.delete(`/modules/${moduleId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Phase deleted successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to delete phase');
    }
  });

  const renameSubjectMutation = useMutation({
    mutationFn: async (newName: string) => {
      const res = await api.patch(`/technologies/${subjectId}`, { name: newName });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Subject renamed successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to rename subject');
    }
  });

  const renamePhaseMutation = useMutation({
    mutationFn: async ({ moduleId, newTitle }: { moduleId: string; newTitle: string }) => {
      const res = await api.patch(`/modules/${moduleId}`, { title: newTitle });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      toast.success('Phase renamed successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to rename phase');
    }
  });

  const renameTopicMutation = useMutation({
    mutationFn: async ({ topicId, newTitle }: { topicId: string; newTitle: string }) => {
      const res = await api.patch(`/topics/${topicId}`, { title: newTitle });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Topic renamed successfully');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to rename topic');
    }
  });

  const seedPresetSyllabusMutation = useMutation({
    mutationFn: async (preset: string) => {
      const res = await api.post(`/technologies/${subjectId}/seed-preset-syllabus`, { preset });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      toast.success('Ready-made syllabus imported successfully!');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to import syllabus');
    }
  });

  const bulkImportSyllabusMutation = useMutation({
    mutationFn: async (text: string) => {
      const res: any = await api.post(`/technologies/${subjectId}/bulk-import`, { text });
      return res.data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
      queryClient.invalidateQueries({ queryKey: ['technologies'] });
      const phasesCount = data?.phasesImported || data?.data?.phasesImported || 0;
      const topicsCount = data?.topicsImported || data?.data?.topicsImported || 0;
      toast.success(`🎉 Successfully imported ${phasesCount} phases and ${topicsCount} topics!`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err.message || 'Failed to import syllabus');
    }
  });

  return {
    subject,
    isLoading,
    isError,
    error,
    updateTopicMutation,
    createPhaseMutation,
    createTopicMutation,
    deleteSubjectMutation,
    deleteTopicMutation,
    deletePhaseMutation,
    renameSubjectMutation,
    renamePhaseMutation,
    renameTopicMutation,
    seedPresetSyllabusMutation,
    bulkImportSyllabusMutation
  };
}
