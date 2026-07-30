import User from '../models/User.js';

export class UserRepository {
  async findByEmail(email: string) {
    return User.findOne({ email });
  }

  async findById(id: string) {
    return User.findById(id);
  }

  async create(data: any) {
    return User.create(data);
  }

  async update(id: string, data: any) {
    return User.findByIdAndUpdate(id, data, { new: true });
  }

  async findByGoogleId(googleId: string) {
    return User.findOne({ googleId });
  }

  async updateRefreshToken(id: string, token: string | null) {
    return User.findByIdAndUpdate(id, { refreshToken: token });
  }

  async updateStreak(id: string, streak: any) {
    return User.findByIdAndUpdate(id, { streak });
  }
}
