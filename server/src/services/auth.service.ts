import { UserRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { generateAccessToken, generateRefreshToken } from '../utils/tokens.js';
import { seedReactForUser } from '../utils/autoSeed.js';
import { logger } from '../utils/logger.js';
import Technology from '../models/Technology.js';
import Module from '../models/Module.js';
import Topic from '../models/Topic.js';
import Note from '../models/Note.js';
import DsaProblem from '../models/DsaProblem.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import Resource from '../models/Resource.js';
import Project from '../models/Project.js';
import Todo from '../models/Todo.js';
import Bookmark from '../models/Bookmark.js';
import Revision from '../models/Revision.js';
import StudySession from '../models/StudySession.js';
import User from '../models/User.js';

const userRepository = new UserRepository();

export class AuthService {
  async register(data: any) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw ApiError.badRequest('Email already in use');
    
    const user = await userRepository.create(data);
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    await userRepository.updateRefreshToken(user.id, refreshToken);

    // Seed starter syllabus asynchronously so registration stays fast
    seedReactForUser(user.id).catch(err =>
      logger.error(`Failed initial seed for user ${user.id}: ${err.message}`)
    );
    
    return { user, accessToken, refreshToken };
  }

  async login(data: any) {
    const user = await userRepository.findByEmail(data.email);
    if (!user) throw ApiError.unauthorized('Invalid credentials');
    
    const isMatch = await (user as any).comparePassword(data.password);
    if (!isMatch) throw ApiError.unauthorized('Invalid credentials');
    
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    await userRepository.updateRefreshToken(user.id, refreshToken);
    
    return { user, accessToken, refreshToken };
  }

  async updateProfile(userId: string, data: { name?: string; avatar?: string; settings?: any }) {
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name.trim();
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.settings !== undefined) updateData.settings = data.settings;
    const updated = await userRepository.update(userId, updateData);
    if (!updated) throw ApiError.notFound('User not found');
    return updated;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    const isMatch = await (user as any).comparePassword(currentPassword);
    if (!isMatch) throw ApiError.badRequest('Current password is incorrect');
    user.password = newPassword;
    await user.save();
    return true;
  }

  async exportUserData(userId: string) {
    const [
      technologies,
      modules,
      topics,
      notes,
      dsaProblems,
      interviewQuestions,
      resources,
      projects,
      todos,
      bookmarks,
      revisions,
      studySessions
    ] = await Promise.all([
      Technology.find({ user: userId }).lean(),
      Module.find({ user: userId }).lean(),
      Topic.find({ user: userId }).lean(),
      Note.find({ user: userId }).lean(),
      DsaProblem.find({ user: userId }).lean(),
      InterviewQuestion.find({ user: userId }).lean(),
      Resource.find({ user: userId }).lean(),
      Project.find({ user: userId }).lean(),
      Todo.find({ user: userId }).lean(),
      Bookmark.find({ user: userId }).lean(),
      Revision.find({ user: userId }).lean(),
      StudySession.find({ user: userId }).lean(),
    ]);

    return {
      exportedAt: new Date().toISOString(),
      technologies,
      modules,
      topics,
      notes,
      dsaProblems,
      interviewQuestions,
      resources,
      projects,
      todos,
      bookmarks,
      revisions,
      studySessions,
    };
  }

  async deleteAccount(userId: string) {
    await Promise.all([
      Technology.deleteMany({ user: userId }),
      Module.deleteMany({ user: userId }),
      Topic.deleteMany({ user: userId }),
      Note.deleteMany({ user: userId }),
      DsaProblem.deleteMany({ user: userId }),
      InterviewQuestion.deleteMany({ user: userId }),
      Resource.deleteMany({ user: userId }),
      Project.deleteMany({ user: userId }),
      Todo.deleteMany({ user: userId }),
      Bookmark.deleteMany({ user: userId }),
      Revision.deleteMany({ user: userId }),
      StudySession.deleteMany({ user: userId }),
    ]);
    await User.findByIdAndDelete(userId);
    return true;
  }
}
