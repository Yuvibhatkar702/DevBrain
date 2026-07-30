import { Request, Response, NextFunction } from 'express';
import { ModuleService } from '../services/module.service';
import { ApiResponse } from '../utils/ApiResponse';

const service = new ModuleService();

export const findAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findAll(req.params.techId, req.user!._id, req.query);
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
    const data = await service.create(req.user!._id, req.params.techId, req.body);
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
