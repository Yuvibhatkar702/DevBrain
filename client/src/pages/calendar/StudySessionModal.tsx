import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Input, Modal, Textarea } from '@/components/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../lib/api';

const schema = z.object({
  date: z.string().min(1, 'Date is required'),
  type: z.string().min(1, 'Type is required'),
  durationMinutes: z.number().min(1, 'Must be at least 1 minute'),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function StudySessionModal({ isOpen, onClose, defaultDate }: { isOpen: boolean; onClose: () => void; defaultDate?: Date }) {
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'DSA Practice',
      durationMinutes: 60,
      date: defaultDate ? defaultDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        ...data,
        date: new Date(data.date).toISOString()
      };
      const res = await api.post('/study-sessions', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-sessions'] });
      toast.success('Session added successfully!');
      reset();
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to add session');
    }
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Study Session">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Date</label>
          <Input type="date" {...register('date')} />
          {errors.date && <p className="text-xs text-red-500">{errors.date.message}</p>}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Type / Topic</label>
            <Input {...register('type')} placeholder="e.g. System Design Mock" />
            {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Duration (mins)</label>
            <Input type="number" {...register('durationMinutes', { valueAsNumber: true })} />
            {errors.durationMinutes && <p className="text-xs text-red-500">{errors.durationMinutes.message}</p>}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Notes</label>
          <Textarea {...register('notes')} placeholder="What did you learn?" />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Saving...' : 'Save Session'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
