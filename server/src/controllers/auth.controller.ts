import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { setTokenCookies, clearTokenCookies } from '../utils/tokens.js';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { user, accessToken, refreshToken } = await authService.register(req.body);
      setTokenCookies(res, accessToken, refreshToken);
      res.status(201).json(ApiResponse.created({ user, accessToken, refreshToken }, 'User registered'));
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { user, accessToken, refreshToken } = await authService.login(req.body);
      setTokenCookies(res, accessToken, refreshToken);
      res.json(ApiResponse.success({ user, accessToken, refreshToken }, 'Logged in successfully'));
    } catch (err) {
      next(err);
    }
  }

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(ApiResponse.success(req.user, 'User profile fetched'));
    } catch (err) {
      next(err);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      clearTokenCookies(res);
      res.json(ApiResponse.success(null, 'Logged out successfully'));
    } catch (err) {
      next(err);
    }
  }
}
