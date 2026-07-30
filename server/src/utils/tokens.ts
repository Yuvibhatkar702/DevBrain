import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { env } from '../config/env.js';

export interface TokenPayload {
  userId: string;
}

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRE as any });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRE as any });
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as TokenPayload;
};

export const setTokenCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: true, // MUST be true for SameSite=None
    sameSite: 'none', // MUST be 'none' for cross-origin cookies between pages.dev and onrender.com
    maxAge: 15 * 60 * 1000, 
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: true, // MUST be true for SameSite=None
    sameSite: 'none', // MUST be 'none' for cross-origin cookies
    maxAge: 7 * 24 * 60 * 60 * 1000, 
  });
};

export const clearTokenCookies = (res: Response) => {
  res.cookie('accessToken', '', { maxAge: 0, httpOnly: true, secure: true, sameSite: 'none' });
  res.cookie('refreshToken', '', { maxAge: 0, httpOnly: true, secure: true, sameSite: 'none' });
};
