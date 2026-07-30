import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Input, Textarea, Modal } from '@/components/ui';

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
  const { register, handleSubmit } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Planned' }
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
    onClose();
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
            <select {...register('status')} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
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
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Project</Button>
        </div>
      </form>
    </Modal>
  );
}