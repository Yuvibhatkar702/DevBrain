import Note from '../models/Note.js';

export class NoteRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    return Note.find({ ...(typeof filters.tags === 'string' ? { tags: filters.tags } : {}), user: userId })
      .sort({ isPinned: -1, updatedAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .exec();
  }
  async findById(id: string) { return Note.findById(id).exec(); }
  async create(data: any) { return Note.create(data); }
  async update(id: string, data: any) { return Note.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec(); }
  async delete(id: string) { return Note.findByIdAndDelete(id).exec(); }
  async findChildren(noteId: string) { return Note.find({ parentNote: noteId }).exec(); }
}
