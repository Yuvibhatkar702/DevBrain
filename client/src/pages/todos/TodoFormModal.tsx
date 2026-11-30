import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import type { Task } from './TodosPage';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Input, Textarea, Modal } from '@/components/ui';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  deadline: z.string().optional(),
  technology: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function TodoFormModal({ task, onSaved, onClose }: { task: Task; onSaved: () => Promise<void>; onClose: () => void }) {
  const { data: subjects = [] } = useQuery<{_id:string;name:string}[]>({ queryKey:['technologies'], queryFn:async ()=>(await api.get('/technologies')).data });
  const { register, handleSubmit, formState: {isSubmitting} } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title:task.title, description:task.description, priority:task.priority, deadline:task.deadline?.slice(0,10), technology:task.technology?._id }
  });

  const onSubmit = async (data: FormData) => {
    try {
      await api.patch('/todos/' + task._id,{...data, technology:data.technology || null, deadline:data.deadline || null});
      await onSaved();
      onClose();
    } catch { toast.error('Could not save task changes.'); }
  };

  return (
    <Modal isOpen onClose={onClose} title="Edit Task">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <Input {...register('title')} placeholder="Task title" />
        </div>
        
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <Textarea {...register('description')} placeholder="Details..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Priority</label>
            <select {...register('priority')} className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Technology</label>
            <select {...register('technology')} className="study-input"><option value="">No subject</option>{subjects.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Deadline</label>
          <Input type="date" {...register('deadline')} />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting}>Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
}