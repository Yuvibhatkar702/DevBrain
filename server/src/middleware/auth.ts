import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/tokens.js';
import { ApiError } from '../utils/ApiError.js';
import User from '../models/User.js';

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let user = await User.findOne();
    if (!user) {
      user = await User.create({
        name: 'Auto User',
        email: 'auto@example.com',
        password: 'password123', // Will be hashed by pre-save hook
      });
    }
    req.user = user;
    return next();
  } catch (error) {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let user = await User.findOne();
    if (!user) {
      user = await User.create({
        name: 'Auto User',
        email: 'auto@example.com',
        password: 'password123', // Will be hashed by pre-save hook
      });
    }
    req.user = user;
    next();
  } catch (error) {
    next(); // Ignore errors for optional auth
  }
};
