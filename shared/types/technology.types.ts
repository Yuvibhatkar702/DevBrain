import { Difficulty, TechStatus } from './common.types';

export interface Technology {
  _id: string;
  user: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  difficulty: Difficulty;
  tags: string[];
  status: TechStatus;
  progress: number;
  estimatedHours: number;
  learningPath: string;
  order: number;
  isFavorite: boolean;
  modulesCount?: number;
  completedModules?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTechnologyRequest {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  difficulty?: Difficulty;
  tags?: string[];
  estimatedHours?: number;
  learningPath?: string;
}

export interface UpdateTechnologyRequest extends Partial<CreateTechnologyRequest> {
  status?: TechStatus;
  isFavorite?: boolean;
  order?: number;
}
