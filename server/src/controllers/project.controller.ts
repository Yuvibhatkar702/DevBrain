import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/project.service';
import { ApiResponse } from '../utils/ApiResponse';
const service = new ProjectService();
export const findAll = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.findAll(req.user!._id, req.query, req.query), 'Success')); } catch (e) { next(e); } };
export const findById = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.findById(req.user!._id, req.params.id), 'Success')); } catch (e) { next(e); } };
export const create = async (req: Request, res: Response, next: NextFunction) => { try { res.status(201).json(ApiResponse.created(await service.create(req.user!._id, req.body), 'Created')); } catch (e) { next(e); } };
export const update = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.update(req.user!._id, req.params.id, req.body), 'Updated')); } catch (e) { next(e); } };
export const remove = async (req: Request, res: Response, next: NextFunction) => { try { await service.delete(req.user!._id, req.params.id); res.json(ApiResponse.success(null, 'Deleted')); } catch (e) { next(e); } };
