import { Request, Response, NextFunction } from 'express';
import { BookmarkService } from '../services/bookmark.service';
import { ApiResponse } from '../utils/ApiResponse';
const service = new BookmarkService();
export const findAll = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.findAll(req.user!._id, req.query.itemType as string, req.query), 'Success')); } catch (e) { next(e); } };
export const toggle = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success(await service.toggle(req.user!._id, req.body.itemType, req.body.itemId), 'Success')); } catch (e) { next(e); } };
export const check = async (req: Request, res: Response, next: NextFunction) => { try { res.json(ApiResponse.success({ isBookmarked: await service.isBookmarked(req.user!._id, req.params.itemType, req.params.itemId) }, 'Success')); } catch (e) { next(e); } };
