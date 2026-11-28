import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Input, Textarea, Modal } from '@/components/ui';
import api from '@/lib/api';

const schema = z.object({
  question: z.string().min(1, 'Question is required'),
  category: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  companyTags: z.string().optional(),
  answer: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function InterviewFormModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { difficulty: 'medium', category: 'Technical', companyTags: '', answer: '' }
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const tags = (data.companyTags || '')
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);
      const res: any = await api.post('/interview', {
        question: data.question.trim(),
        category: data.category,
        difficulty: data.difficulty,
        answer: data.answer || '',
        tags,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-questions'] });
      queryClient.invalidateQueries({ queryKey: ['interview-stats'] });
      toast.success('Interview question saved!');
      reset();
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to save question');
    }
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Interview Question">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs uppercase tracking-wider font-semibold">Question</label>
          <Textarea {...register('question')} placeholder="Explain closures in JavaScript..." />
          {errors.question && <p className="text-xs text-red-500 mt-1">{errors.question.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider font-semibold">Category</label>
            <select {...register('category')} className="flex h-10 w-full rounded border border-input bg-transparent px-3 py-2 text-sm">
              <option value="Technical" className="bg-background">Technical</option>
              <option value="Behavioral" className="bg-background">Behavioral</option>
              <option value="System Design" className="bg-background">System Design</option>
              <option value="Database" className="bg-background">Database</option>
              <option value="HR" className="bg-background">HR</option>
              <option value="Coding" className="bg-background">Coding</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider font-semibold">Difficulty</label>
            <select {...register('difficulty')} className="flex h-10 w-full rounded border border-input bg-transparent px-3 py-2 text-sm">
              <option value="easy" className="bg-background">Easy</option>
              <option value="medium" className="bg-background">Medium</option>
              <option value="hard" className="bg-background">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase tracking-wider font-semibold">Company / Topic Tags (comma separated)</label>
          <Input {...register('companyTags')} placeholder="Google, Meta, React" />
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase tracking-wider font-semibold">Answer / Key Points</label>
          <Textarea {...register('answer')} placeholder="Write a crisp interview-ready answer..." className="min-h-[110px]" />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={createMutation.isPending}>Save Question</Button>
        </div>
      </form>
    </Modal>
  );
}
