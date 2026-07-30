import { Request, Response, NextFunction } from 'express';
import { SearchService } from '../services/search.service';
import { ApiResponse } from '../utils/ApiResponse';
const service = new SearchService();
export const globalSearch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = req.query.q as string || '';
    res.json(ApiResponse.success(await service.globalSearch(req.user!._id, q, 20), 'Success'));
  } catch (e) { next(e); }
};
