import Todo from '../models/Todo.js';

export class TodoRepository {
  async findAll(userId: string, filters: any, pagination: any) {
    const query: any = { user: userId };
    if (filters?.isCompleted !== undefined) {
      query.isCompleted = filters.isCompleted === 'true' || filters.isCompleted === true;
    }
    if (filters?.priority) query.priority = filters.priority;
    if (filters?.technology) query.technology = filters.technology;
    if (filters?.topic) query.topic = filters.topic;

    return Todo.find(query)
      .populate('technology', 'name')
      .populate('topic', 'title module isCompleted')
      .sort({ isCompleted: 1, scheduledDate: 1, createdAt: -1 })
      .skip(Number(pagination?.skip) || 0)
      .limit(Number(pagination?.limit) || 100)
      .exec();
  }

  async findById(id: string) {
    return Todo.findById(id)
      .populate('technology', 'name')
      .populate('topic', 'title module isCompleted')
      .exec();
  }

  async findDuplicateTopic(userId: string, topicId: string) {
    return Todo.findOne({ user: userId, topic: topicId, isCompleted: false }).exec();
  }

  async create(data: any) {
    const created = await Todo.create(data);
    return this.findById(created._id.toString());
  }

  async update(id: string, data: any) {
    return Todo.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('technology', 'name')
      .populate('topic', 'title module isCompleted')
      .exec();
  }

  async delete(id: string) {
    return Todo.findByIdAndDelete(id).exec();
  }

  async toggleComplete(id: string) {
    const todo = await Todo.findById(id);
    if (!todo) return null;
    todo.isCompleted = !todo.isCompleted;
    todo.completedAt = todo.isCompleted ? new Date() : undefined;
    await todo.save();
    return this.findById(todo._id.toString());
  }

  async carryForwardPastIncomplete(userId: string) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return Todo.updateMany(
      {
        user: userId,
        isCompleted: false,
        scheduledDate: { $lt: startOfToday },
      },
      { $set: { scheduledDate: new Date() } }
    ).exec();
  }
}
