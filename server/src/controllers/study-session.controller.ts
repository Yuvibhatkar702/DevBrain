import { Request, Response, NextFunction } from 'express';
import { StudySessionService } from '../services/study-session.service';
import { ApiResponse } from '../utils/ApiResponse';
const service = new StudySessionService();
export const findAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { start, end } = req.query;
    res.json(ApiResponse.success(await service.findByDateRange(req.user!._id, new Date(start as string), new Date(end as string)), 'Success'));
  } catch (e) { next(e); }
};
export const create = async (req: Request, res: Response, next: NextFunction) => { try { res.status(201).json(ApiResponse.created(await service.create(req.user!._id, req.body), 'Created')); } catch (e) { next(e); } };
export const update = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.update(req.user!._id, req.params.id, req.body), 'Updated')); } catch (e) { next(e); } };
export const remove = async (req: Request, res: Response, next: NextFunction) => { try { await service.delete(req.user!._id, req.params.id); res.json(ApiResponse.success(null, 'Deleted')); } catch (e) { next(e); } };
