import { UserRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { generateAccessToken, generateRefreshToken } from '../utils/tokens.js';
import { seedReactForUser } from '../utils/autoSeed.js';
import bcrypt from 'bcryptjs';

const userRepository = new UserRepository();

export class AuthService {
  async register(data: any) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw ApiError.badRequest('Email already in use');
    
    const user = await userRepository.create(data);
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    await userRepository.updateRefreshToken(user.id, refreshToken);
    
    // Auto-seed React for new user asynchronously
    seedReactForUser(user.id).catch(() => {});
    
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
    
    // Ensure React phases exist for user asynchronously
    seedReactForUser(user.id).catch(() => {});
    
    return { user, accessToken, refreshToken };
  }
}
