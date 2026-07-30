import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
      
      const techRes = await api.get(`/technologies/${subjectId}`);
      const tech = techRes.data;
      
      const modulesRes = await api.get(`/modules/technology/${subjectId}`);
      const modules = modulesRes.data;
      
      const topicsPromises = modules.map((m: any) => api.get(`/topics/module/${m._id}`));
      const topicsRes = await Promise.all(topicsPromises);
      
      const topics = topicsRes.flatMap(res => res.data);
      
      const mappedTopics: TopicData[] = topics.map((t: any) => ({
        id: t._id,
        phase: modules.find((m: any) => m._id === t.module)?.name || 'General Topics',
        moduleId: t.module,
        title: t.title,
        completed: t.isCompleted,
        notes: t.content,
        codeFiles: t.codeExamples,
        references: t.resources
      }));
      
      return {
        id: tech._id,
        name: tech.name,
        color: tech.color || 'bg-indigo-600',
        iconType: tech.icon || 'folder',
        phases: modules.map((m: any) => ({ id: m._id, name: m.name })),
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
        resources: topic.references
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
      const payload = { name: phaseName, order: 0 };
      const res = await api.post(`/modules/technology/${subjectId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  const createTopicMutation = useMutation({
    mutationFn: async ({ moduleId, title }: { moduleId: string, title: string }) => {
      const payload = { title, isCompleted: false, order: 0 };
      const res = await api.post(`/topics/module/${moduleId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subject-full', subjectId] });
    }
  });

  return {
    subject,
    isLoading,
    isError,
    error,
    updateTopicMutation,
    createPhaseMutation,
    createTopicMutation
  };
}
