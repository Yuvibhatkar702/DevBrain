import { Difficulty, InterviewCategory, RevisionStatus } from './common.types';

export interface InterviewQuestion {
  _id: string;
  user: string;
  question: string;
  answer: string;
  personalAnswer: string;
  category: InterviewCategory;
  technology: string;
  difficulty: Difficulty;
  companyAsked: string[];
  tags: string[];
  revisionStatus: RevisionStatus;
  isBookmarked: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInterviewQuestionRequest {
  question: string;
  answer?: string;
  personalAnswer?: string;
  category?: InterviewCategory;
  technology?: string;
  difficulty?: Difficulty;
  companyAsked?: string[];
  tags?: string[];
}

export interface UpdateInterviewQuestionRequest extends Partial<CreateInterviewQuestionRequest> {
  revisionStatus?: RevisionStatus;
  isBookmarked?: boolean;
  isFavorite?: boolean;
}
