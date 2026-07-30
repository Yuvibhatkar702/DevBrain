export interface Note {
  _id: string;
  user: string;
  title: string;
  content: string;
  technology: string | null;
  module: string | null;
  topic: string | null;
  parentNote: string | null;
  tags: string[];
  isFavorite: boolean;
  isBookmarked: boolean;
  isPinned: boolean;
  children?: Note[];
  technologyName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteRequest {
  title: string;
  content?: string;
  technology?: string;
  module?: string;
  topic?: string;
  parentNote?: string;
  tags?: string[];
}

export interface UpdateNoteRequest extends Partial<CreateNoteRequest> {
  isFavorite?: boolean;
  isBookmarked?: boolean;
  isPinned?: boolean;
}
