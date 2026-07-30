import Todo from '../models/Todo.js';

export class TodoRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    return Todo.find({ user: userId, ...filters })
      .sort({ dueDate: 1, priority: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .exec();
  }
  async findById(id: string) { return Todo.findById(id).exec(); }
  async create(data: any) { return Todo.create(data); }
  async update(id: string, data: any) { return Todo.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec(); }
  async delete(id: string) { return Todo.findByIdAndDelete(id).exec(); }
  async toggleComplete(id: string) {
    const todo = await Todo.findById(id);
    if (!todo) return null;
    todo.isCompleted = !todo.isCompleted;
    todo.completedAt = todo.isCompleted ? new Date() : undefined;
    return todo.save();
  }
}
