import { Request, Response, NextFunction } from 'express';
import { ProgressService } from '../services/progress.service';
import { ApiResponse } from '../utils/ApiResponse';
const service = new ProgressService();
export const overview = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.getOverview(req.user!._id), 'Success')); } catch (e) { next(e); } };
export const weekly = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.getWeekly(req.user!._id), 'Success')); } catch (e) { next(e); } };
export const monthly = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.getMonthly(req.user!._id), 'Success')); } catch (e) { next(e); } };
export const streak = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.getStreak(req.user!._id), 'Success')); } catch (e) { next(e); } };
export const byTechnology = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success({}, 'Success')); } catch (e) { next(e); } }; // stub
