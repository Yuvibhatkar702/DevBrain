import { ProjectStatus } from './common.types';

export interface Project {
  _id: string;
  user: string;
  title: string;
  description: string;
  githubUrl: string;
  liveUrl: string;
  screenshots: string[];
  technologies: string[];
  challenges: string[];
  solutions: string[];
  lessonsLearned: string[];
  status: ProjectStatus;
  isFavorite: boolean;
  technologyNames?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectRequest {
  title: string;
  description?: string;
  githubUrl?: string;
  liveUrl?: string;
  technologies?: string[];
  status?: ProjectStatus;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {
  screenshots?: string[];
  challenges?: string[];
  solutions?: string[];
  lessonsLearned?: string[];
  isFavorite?: boolean;
}
