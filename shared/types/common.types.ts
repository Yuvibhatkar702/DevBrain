// Common enums and types shared across the application

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type TechStatus = 'not_started' | 'in_progress' | 'completed' | 'on_hold';
export type ModuleStatus = 'not_started' | 'in_progress' | 'completed' | 'revision';
export type TopicStatus = 'not_started' | 'in_progress' | 'completed' | 'revision';
export type ResourceType = 'youtube' | 'documentation' | 'article' | 'blog' | 'github' | 'pdf' | 'medium' | 'devto' | 'stackoverflow' | 'reddit' | 'website' | 'other';
export type ResourceStatus = 'to_read' | 'reading' | 'completed' | 'archived';
export type DsaDifficulty = 'easy' | 'medium' | 'hard';
export type DsaPlatform = 'leetcode' | 'hackerrank' | 'codeforces' | 'gfg' | 'codechef' | 'other';
export type DsaStatus = 'unsolved' | 'attempted' | 'solved' | 'revisit';
export type DsaTopic = 'arrays' | 'strings' | 'linked_list' | 'stack' | 'queue' | 'trees' | 'graphs' | 'heap' | 'trie' | 'binary_search' | 'recursion' | 'backtracking' | 'greedy' | 'dynamic_programming' | 'bit_manipulation' | 'sliding_window' | 'two_pointer' | 'sorting' | 'hashing' | 'math' | 'other';
export type InterviewCategory = 'technical' | 'behavioral' | 'hr' | 'coding' | 'system_design' | 'database';
export type RevisionStatus = 'pending' | 'revised' | 'mastered';
export type ProjectStatus = 'planned' | 'in_progress' | 'completed' | 'on_hold';
export type TodoPriority = 'low' | 'medium' | 'high' | 'urgent';
export type SessionType = 'study' | 'revision' | 'interview_prep' | 'dsa' | 'project' | 'mock_interview';
export type BookmarkItemType = 'resource' | 'topic' | 'interview_question' | 'note' | 'project' | 'dsa_problem';
export type RevisionItemType = 'topic' | 'dsa_problem' | 'interview_question' | 'note';
export type ThemeMode = 'dark' | 'light' | 'system';
export type AuthProvider = 'local' | 'google';

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}
