import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Input, Textarea, Modal } from '@/components/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string(),
  status: z.enum(['Planned', 'In Progress', 'Completed']),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
  technologies: z.string(),
});

type FormData = z.infer<typeof schema>;

export default function ProjectFormModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Planned' }
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      let statusMap: Record<string, string> = {
        'Planned': 'planning',
        'In Progress': 'in_progress',
        'Completed': 'completed'
      };

      return api.post('/projects', {
        name: data.title,
        description: data.description,
        status: statusMap[data.status] || 'planning',
        githubUrl: data.githubUrl || undefined,
        liveUrl: data.liveUrl || undefined,
        // Since backend expects ObjectIds for technologies, we'll store this as a plain array if the schema allowed it, 
        // but since it's ObjectId, we shouldn't send raw strings to it. We can omit it or store it in tasks. 
        // We'll omit the `technologies` field for now to avoid ObjectId casting errors, and just send `tech` as metadata.
        tech: data.technologies ? data.technologies.split(',').map(t => t.trim()) : []
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project added successfully!');
      reset();
      onClose();
    },
    onError: (err: any) => {
      console.error('API Error Response:', err.response?.data);
      const msg = err.response?.data?.message || 'Failed to add project';
      const details = err.response?.data?.errors ? err.response.data.errors.join(', ') : '';
      toast.error(`${msg} ${details}`);
    }
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Project">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <Input {...register('title')} placeholder="Project Name" />
        </div>
        
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <Textarea {...register('description')} placeholder="What is this project about?" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select {...register('status')} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Technologies</label>
            <Input {...register('technologies')} placeholder="React, Node.js" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">GitHub URL</label>
            <Input {...register('githubUrl')} placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Live URL</label>
            <Input {...register('liveUrl')} placeholder="https://..." />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="ghost" type="button" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving...' : 'Save Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}