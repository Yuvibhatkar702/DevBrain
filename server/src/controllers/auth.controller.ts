import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { setTokenCookies, clearTokenCookies, verifyRefreshToken, generateAccessToken, generateRefreshToken } from '../utils/tokens.js';
import User from '../models/User.js';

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

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) {
        return res.status(401).json({ success: false, message: 'No refresh token' });
      }

      const decoded = verifyRefreshToken(token);
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      const newAccessToken = generateAccessToken(user.id);
      const newRefreshToken = generateRefreshToken(user.id);
      setTokenCookies(res, newAccessToken, newRefreshToken);

      res.json(ApiResponse.success({ accessToken: newAccessToken, refreshToken: newRefreshToken }, 'Token refreshed'));
    } catch (err) {
      clearTokenCookies(res);
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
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

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.updateProfile(req.user!._id.toString(), req.body);
      res.json(ApiResponse.success(user, 'Profile updated successfully'));
    } catch (err) {
      next(err);
    }
  }

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.changePassword(
        req.user!._id.toString(),
        req.body.currentPassword,
        req.body.newPassword
      );
      res.json(ApiResponse.success(null, 'Password changed successfully'));
    } catch (err) {
      next(err);
    }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.requestPasswordReset(req.body.email);
      res.json(
        ApiResponse.success(
          result,
          'If an account with that email exists, a password reset link has been generated.'
        )
      );
    } catch (err) {
      next(err);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.resetPassword(req.params.token, req.body.password);
      clearTokenCookies(res);
      res.json(ApiResponse.success(null, 'Password has been reset. You can now log in.'));
    } catch (err) {
      next(err);
    }
  }

  async exportData(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await authService.exportUserData(req.user!._id.toString());
      res.json(ApiResponse.success(data, 'Data exported successfully'));
    } catch (err) {
      next(err);
    }
  }

  async deleteAccount(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.deleteAccount(req.user!._id.toString());
      clearTokenCookies(res);
      res.json(ApiResponse.success(null, 'Account deleted successfully'));
    } catch (err) {
      next(err);
    }
  }
}
