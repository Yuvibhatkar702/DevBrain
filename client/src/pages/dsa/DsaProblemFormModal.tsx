import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form'; // Assuming standard usage, wait, using react-hook-form as instructed
import { useForm as useRHForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Input, Textarea, Modal } from '@/components/ui';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  platform: z.string().min(1, 'Platform is required'),
  problemLink: z.string().url('Must be a valid URL'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  topics: z.string().min(1, 'Topics are required'), // simplified for now
  problemStatement: z.string(),
});

type FormData = z.infer<typeof schema>;

export default function DsaProblemFormModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useRHForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { difficulty: 'Easy' }
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add DSA Problem">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <Input {...register('title')} placeholder="Two Sum" />
          {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Platform</label>
            <select {...register('platform')} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="LeetCode">LeetCode</option>
              <option value="HackerRank">HackerRank</option>
              <option value="Codeforces">Codeforces</option>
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
          <label className="mb-1 block text-sm font-medium">Problem Link</label>
          <Input {...register('problemLink')} placeholder="https://leetcode.com/problems/..." />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Topics (comma separated)</label>
          <Input {...register('topics')} placeholder="Arrays, Hash Table" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Problem Statement</label>
          <Textarea {...register('problemStatement')} placeholder="Given an array of integers..." />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Problem</Button>
        </div>
      </form>
    </Modal>
  );
}