import { ThemeMode, AuthProvider } from './common.types';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  provider: AuthProvider;
  settings: UserSettings;
  streak: UserStreak;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  theme: ThemeMode;
  language: string;
  notifications: {
    revision: boolean;
    interview: boolean;
    daily: boolean;
    practice: boolean;
  };
}

export interface UserStreak {
  current: number;
  longest: number;
  lastActiveDate: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserProfile;
  accessToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  name?: string;
  avatar?: string;
}
