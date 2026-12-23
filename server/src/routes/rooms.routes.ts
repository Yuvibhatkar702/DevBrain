import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const Room = mongoose.model('StudyRoom', new mongoose.Schema({
  code: {type: String, unique: true, required: true},
  owner: {type: String, required: true},
  expires: {type: Date, required: true, expires: 0},
  messages: [{name: String, text: String, at: Date}]
}));

const rooms = Router();
rooms.use(authenticate);
const limit = rateLimit({ windowMs: 60000, limit: 25, message: {message:'Please slow down.'} });
rooms.post('/', limit, async (req, res, next) => {
  try {
    const code = randomBytes(16).toString('hex');
    await Room.create({code, owner: String(req.user!._id), expires: new Date(Date.now() + 86400000)});
    res.json(ApiResponse.created({code}));
  } catch (error) { next(error); }
});

// Keep invitation codes out of request URLs and access logs.
rooms.post('/sync', async (req, res, next) => {
  try {
    const code = req.body?.code;
    if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code)) throw new ApiError(400, 'Invalid room code.');
    const filter = {code, expires: {$gt: new Date()}};
    const owner = String(req.user!._id);
    if (req.body.close === true) {
      const deleted = await Room.deleteOne({...filter, owner});
      if (!deleted.deletedCount) throw new ApiError(404, 'Room unavailable.');
      res.json(ApiResponse.success({closed:true}));
      return;
    }
    const text = req.body.text;
    if (text !== undefined && (typeof text !== 'string' || !text.trim() || text.length > 1000))
      throw new ApiError(400, 'Use 1–1000 characters.');
    const room = text ? await Room.findOneAndUpdate(filter, {
      $push: {messages: {$each: [{name: req.user!.name || 'Student', text: text.trim(), at: new Date()}], $slice: -100}}
    }, {new:true}) : await Room.findOne(filter);
    if (!room) throw new ApiError(404, 'Room closed, expired or unknown.');
    res.json(ApiResponse.success({messages: room.messages, owner: room.owner === owner, expires: room.expires}));
  } catch (error) { next(error); }
});
export default rooms;
