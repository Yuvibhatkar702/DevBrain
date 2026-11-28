import React from 'react';
import { Modal } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { Textarea } from '@/components/ui';
import { Select } from '@/components/ui';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { DIFFICULTY_OPTIONS, PRIORITY_OPTIONS, RESOURCE_TYPES } from '../../lib/constants';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

const schema = z.object({
  url: z.string().url('Invalid URL').min(1, 'URL is required'),
  title: z.string().min(1, 'Title is required'),
  type: z.string().min(1, 'Type is required'),
  description: z.string().optional(),
  technologyId: z.string().optional(),
  tags: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
  readingTimeMinutes: z.number().min(0).optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export interface ResourceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<FormValues>;
  mode: 'create' | 'edit';
}

export default function ResourceFormModal({ isOpen, onClose, initialData, mode }: ResourceFormModalProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, watch, setValue } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialData || {
      priority: 'medium',
      difficulty: 'intermediate',
      type: 'article',
    }
  });

  const url = watch('url');
  const [isDetecting, setIsDetecting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      reset(initialData || { priority: 'medium', difficulty: 'intermediate', type: 'article' });
    }
  }, [isOpen, initialData, reset]);

  const handleDetect = async () => {
    if (!url) return;
    try {
      setIsDetecting(true);
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, '');
      if (host.includes('youtube.com') || host.includes('youtu.be')) {
        setValue('type', 'video');
        setValue('title', 'YouTube Tutorial');
      } else if (host.includes('github.com')) {
        setValue('type', 'github');
        const repoPart = parsed.pathname.split('/').filter(Boolean).slice(0, 2).join('/');
        setValue('title', repoPart ? `GitHub: ${repoPart}` : 'GitHub Repository');
      } else if (host.includes('react.dev') || host.includes('developer.mozilla.org') || host.includes('docs')) {
        setValue('type', 'documentation');
        setValue('title', `Docs (${host})`);
      } else {
        setValue('type', 'article');
        setValue('title', `Article on ${host}`);
      }
      toast.success('Resource details auto-filled');
    } catch (error) {
      toast.error('Please enter a valid URL first');
    } finally {
      setIsDetecting(false);
    }
  };

  const queryClient = useQueryClient();

  const { data: technologies = [] } = useQuery({
    queryKey: ['technologies'],
    queryFn: async () => ((await api.get('/technologies')) as any).data || [],
    enabled: isOpen,
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const payload = {
        ...data,
        technology: data.technologyId || undefined,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      const res = await api.post('/resources', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.success('Resource created successfully');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to save resource');
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormValues & { _id?: string }) => {
      // Note: we assume initialData._id is passed if editing, though it's missing from FormValues
      const payload = { ...data };
      const res = await api.patch(`/resources/${(initialData as any)._id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.success('Resource updated successfully');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update resource');
    }
  });

  const onSubmit = (data: FormValues) => {
    if (mode === 'create') {
      createMutation.mutate(data);
    } else {
      updateMutation.mutate(data);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'create' ? 'Add Resource' : 'Edit Resource'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Input label="URL" placeholder="https://..." {...register('url')} error={errors.url?.message} />
          </div>
          <Button 
            type="button" 
            variant="secondary" 
            onClick={handleDetect}
            isLoading={isDetecting}
            disabled={!url || isDetecting}
          >
            <Search className="w-4 h-4 mr-2" /> Detect
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Input label="Title" placeholder="Resource title" {...register('title')} error={errors.title?.message} />
            
            <Select 
              label="Type" 
              options={RESOURCE_TYPES}
              {...register('type')} 
              error={errors.type?.message} 
            />
            
            <Textarea label="Description" placeholder="Brief description..." {...register('description')} error={errors.description?.message} />
            
            <Input 
              label="Tags (comma separated)" 
              placeholder="e.g. react, hooks, tutorial" 
              {...register('tags')} 
              error={errors.tags?.message} 
            />
          </div>

          <div className="space-y-4">
            <Select 
              label="Technology (Optional)" 
              options={[
                { value: '', label: 'None' },
                ...technologies.map((t: any) => ({ value: t._id, label: t.name })),
              ]}
              {...register('technologyId')} 
              error={errors.technologyId?.message} 
            />

            <div className="grid grid-cols-2 gap-4">
              <Select 
                label="Priority" 
                options={PRIORITY_OPTIONS}
                {...register('priority')} 
                error={errors.priority?.message} 
              />
              <Select 
                label="Difficulty" 
                options={DIFFICULTY_OPTIONS}
                {...register('difficulty')} 
                error={errors.difficulty?.message} 
              />
            </div>

            <Input 
              label="Reading/Watch Time (mins)" 
              type="number" 
              placeholder="15" 
              {...register('readingTimeMinutes', { valueAsNumber: true })} 
              error={errors.readingTimeMinutes?.message} 
            />

            <Textarea 
              label="Personal Notes" 
              placeholder="Why did you save this?" 
              {...register('notes')} 
              error={errors.notes?.message} 
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border-color">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{mode === 'create' ? 'Create' : 'Save Changes'}</Button>
        </div>
      </form>
    </Modal>
  );
}
