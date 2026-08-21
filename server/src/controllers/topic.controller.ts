import { Request, Response, NextFunction } from 'express';
import { TopicService } from '../services/topic.service';
import { ApiResponse } from '../utils/ApiResponse';

const service = new TopicService();

export const findAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findAll(req.params.moduleId, req.user!._id, req.query);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};
export const findRecent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findRecentlyOpened(req.user!._id, 10);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};
export const findStarred = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findStarred(req.user!._id);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};
export const findById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findById(req.user!._id, req.params.id);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};
export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.create(req.user!._id, req.params.moduleId, req.body);
    res.status(201).json(ApiResponse.created(data, 'Created'));
  } catch (error) { next(error); }
};
export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.update(req.user!._id, req.params.id, req.body);
    res.json(ApiResponse.success(data, 'Updated'));
  } catch (error) { next(error); }
};
export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await service.delete(req.user!._id, req.params.id);
    res.json(ApiResponse.success(null, 'Deleted'));
  } catch (error) { next(error); }
};
export const addCodeExample = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.addCodeExample(req.user!._id, req.params.id, req.body);
    res.json(ApiResponse.success(data, 'Added'));
  } catch (error) { next(error); }
};
export const removeCodeExample = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.removeCodeExample(req.user!._id, req.params.id, req.params.exampleId);
    res.json(ApiResponse.success(data, 'Removed'));
  } catch (error) { next(error); }
};

export const chatWithTutor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reply = await service.chatWithTutor(req.user!._id, req.params.id, req.body.messages || []);
    res.json(ApiResponse.success({ reply }, 'Generated reply'));
  } catch (error) { next(error); }
};
