import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Input, Textarea, Modal } from '@/components/ui';

const schema = z.object({
  question: z.string().min(1, 'Question is required'),
  category: z.string(),
  technology: z.string(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  companyTags: z.string(),
  answer: z.string(),
});

type FormData = z.infer<typeof schema>;

export default function InterviewFormModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { difficulty: 'Medium', category: 'Technical' }
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Interview Question">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Question</label>
          <Textarea {...register('question')} placeholder="What is..." />
          {errors.question && <p className="text-xs text-red-500">{errors.question.message}</p>}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Category</label>
            <select {...register('category')} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="Technical">Technical</option>
              <option value="Behavioral">Behavioral</option>
              <option value="HR">HR</option>
              <option value="System Design">System Design</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Difficulty</label>
            <select {...register('difficulty')} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Technology</label>
          <Input {...register('technology')} placeholder="React, Node.js" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Company Tags (comma separated)</label>
          <Input {...register('companyTags')} placeholder="Google, Meta" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Official Answer</label>
          <Textarea {...register('answer')} placeholder="The answer is..." />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Question</Button>
        </div>
      </form>
    </Modal>
  );
}