import { Difficulty, Priority, ResourceType, ResourceStatus } from './common.types';

export interface Resource {
  _id: string;
  user: string;
  title: string;
  url: string;
  thumbnail: string;
  description: string;
  type: ResourceType;
  technology: string | null;
  module: string | null;
  topic: string | null;
  tags: string[];
  priority: Priority;
  difficulty: Difficulty;
  personalRating: number;
  status: ResourceStatus;
  isFavorite: boolean;
  isBookmarked: boolean;
  lastOpenedAt: string | null;
  readingTimeMinutes: number;
  notes: string;
  dateAdded: string;
  technologyName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResourceRequest {
  title: string;
  url: string;
  description?: string;
  type?: ResourceType;
  technology?: string;
  module?: string;
  topic?: string;
  tags?: string[];
  priority?: Priority;
  difficulty?: Difficulty;
  readingTimeMinutes?: number;
  notes?: string;
}

export interface UpdateResourceRequest extends Partial<CreateResourceRequest> {
  personalRating?: number;
  status?: ResourceStatus;
  isFavorite?: boolean;
  isBookmarked?: boolean;
}

export interface DetectResourceResponse {
  type: ResourceType;
  title?: string;
  thumbnail?: string;
  description?: string;
}
