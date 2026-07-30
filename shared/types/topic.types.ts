import { Difficulty, TopicStatus } from './common.types';

export interface CodeExample {
  _id?: string;
  title: string;
  language: string;
  code: string;
  output: string;
  notes: string;
}

export interface PracticeTask {
  _id?: string;
  task: string;
  completed: boolean;
}

export interface TopicInterviewQuestion {
  _id?: string;
  question: string;
  answer: string;
}

export interface Topic {
  _id: string;
  user: string;
  technology: string;
  module: string;
  title: string;
  slug: string;
  explanation: string;
  personalNotes: string;
  codeExamples: CodeExample[];
  outputImages: string[];
  practiceTasks: PracticeTask[];
  importantPoints: string[];
  interviewQuestions: TopicInterviewQuestion[];
  commonMistakes: string[];
  bestPractices: string[];
  revisionNotes: string;
  difficulty: Difficulty;
  status: TopicStatus;
  isFavorite: boolean;
  isBookmarked: boolean;
  lastOpenedAt: string | null;
  order: number;
  technologyName?: string;
  moduleName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTopicRequest {
  title: string;
  explanation?: string;
  personalNotes?: string;
  difficulty?: Difficulty;
}

export interface UpdateTopicRequest extends Partial<CreateTopicRequest> {
  codeExamples?: CodeExample[];
  practiceTasks?: PracticeTask[];
  importantPoints?: string[];
  interviewQuestions?: TopicInterviewQuestion[];
  commonMistakes?: string[];
  bestPractices?: string[];
  revisionNotes?: string;
  status?: TopicStatus;
  isFavorite?: boolean;
  isBookmarked?: boolean;
  order?: number;
}
