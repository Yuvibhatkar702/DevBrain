import { Difficulty, Priority, ModuleStatus } from './common.types';

export interface Module {
  _id: string;
  user: string;
  technology: string;
  title: string;
  slug: string;
  description: string;
  priority: Priority;
  difficulty: Difficulty;
  estimatedMinutes: number;
  status: ModuleStatus;
  completionPercentage: number;
  revisionDate: string | null;
  order: number;
  isFavorite: boolean;
  topicsCount?: number;
  completedTopics?: number;
  technologyName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateModuleRequest {
  title: string;
  description?: string;
  priority?: Priority;
  difficulty?: Difficulty;
  estimatedMinutes?: number;
  revisionDate?: string;
}

export interface UpdateModuleRequest extends Partial<CreateModuleRequest> {
  status?: ModuleStatus;
  isFavorite?: boolean;
  order?: number;
}
