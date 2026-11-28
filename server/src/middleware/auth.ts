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

function extractAccessToken(req: Request): string | undefined {
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return undefined;
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      return next(ApiError.unauthorized('Not authorized, no token'));
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return next(ApiError.unauthorized('User not found'));
    }

    req.user = user;
    return next();
  } catch (error) {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = extractAccessToken(req);
    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId).select('-password');
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    next(); // Ignore errors for optional auth
  }
};
