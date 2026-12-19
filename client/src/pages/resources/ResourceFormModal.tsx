import React from 'react';
import { Modal } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { Textarea } from '@/components/ui';
import { Select } from '@/components/ui';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { RESOURCE_TYPES } from '../../lib/constants';
import toast from 'react-hot-toast';
import { Sparkles } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

const schema = z.object({
  url: z.string().url('Invalid URL').min(1, 'URL is required'),
  title: z.string().min(1, 'Title is required'),
  type: z.string().min(1, 'Type is required'),
  description: z.string().optional(),
  technologyId: z.string().optional(),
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
      type: 'article',
    }
  });

  const url = watch('url');
  const [isDetecting, setIsDetecting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      reset(initialData || { type: 'article' });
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
        setValue('type', 'repository');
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
    } catch {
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
      const payload = {
        ...data,
        technology: data.technologyId || undefined,
      };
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
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1.5">
          <div className="flex gap-2.5 items-end">
            <div className="flex-1 min-w-0">
              <Input
                label="Resource URL"
                placeholder="https://github.com/..."
                {...register('url')}
                error={errors.url?.message}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={handleDetect}
              isLoading={isDetecting}
              disabled={!url || isDetecting}
              className="shrink-0"
            >
              <Sparkles className="w-4 h-4 mr-1.5" /> Detect
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Paste a link and click Detect to auto-fill title and type.
          </p>
        </div>

        <Input
          label="Title"
          placeholder="e.g. React Documentation or GitHub Repo"
          {...register('title')}
          error={errors.title?.message}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Type"
            options={RESOURCE_TYPES}
            {...register('type')}
            error={errors.type?.message}
          />
          <Select
            label="Technology (Optional)"
            options={[
              { value: '', label: 'None' },
              ...technologies.map((t: any) => ({ value: t._id, label: t.name })),
            ]}
            {...register('technologyId')}
            error={errors.technologyId?.message}
          />
        </div>

        <Textarea
          label="Description"
          rows={3}
          placeholder="Brief description of what this resource covers..."
          {...register('description')}
          error={errors.description?.message}
        />

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting || createMutation.isPending || updateMutation.isPending}>
            {mode === 'create' ? 'Create' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
