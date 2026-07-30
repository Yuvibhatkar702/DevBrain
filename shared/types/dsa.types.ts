import { DsaDifficulty, DsaPlatform, DsaStatus, DsaTopic } from './common.types';

export interface DsaSolution {
  _id?: string;
  title: string;
  approach: string;
  code: string;
  language: string;
  timeComplexity: string;
  spaceComplexity: string;
  isOptimized: boolean;
  notes: string;
}

export interface DsaProblem {
  _id: string;
  user: string;
  title: string;
  platform: DsaPlatform;
  problemLink: string;
  difficulty: DsaDifficulty;
  topic: DsaTopic[];
  problemStatement: string;
  solutions: DsaSolution[];
  dryRun: string;
  notes: string;
  mistakes: string[];
  status: DsaStatus;
  revisionCount: number;
  isFavorite: boolean;
  solvedDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateDsaProblemRequest {
  title: string;
  platform?: DsaPlatform;
  problemLink?: string;
  difficulty?: DsaDifficulty;
  topic?: DsaTopic[];
  problemStatement?: string;
}

export interface UpdateDsaProblemRequest extends Partial<CreateDsaProblemRequest> {
  solutions?: DsaSolution[];
  dryRun?: string;
  notes?: string;
  mistakes?: string[];
  status?: DsaStatus;
  isFavorite?: boolean;
  tags?: string[];
}
