import { Request, Response, NextFunction } from 'express';
import { TechnologyService } from '../services/technology.service';
import { ApiResponse } from '../utils/ApiResponse';

const service = new TechnologyService();

export const findAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findAll(req.user!._id, req.query, req.query);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};

export const findById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.findById(req.user!._id, req.params.id);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};

export const findFullById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.getFullSubjectData(req.user!._id, req.params.id);
    res.json(ApiResponse.success(data, 'Success'));
  } catch (error) { next(error); }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.create(req.user!._id, req.body);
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

export const toggleFavorite = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.toggleFavorite(req.user!._id, req.params.id);
    res.json(ApiResponse.success(data, 'Toggled'));
  } catch (error) { next(error); }
};

export const reorder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.reorder(req.user!._id, req.params.id, req.body.order);
    res.json(ApiResponse.success(data, 'Reordered'));
  } catch (error) { next(error); }
};

export const seedPresetSyllabus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const preset = req.body.preset || 'mysql';
    const data = await service.seedPresetSyllabus(req.user!._id, req.params.id, preset);
    res.json(ApiResponse.success(data, 'Syllabus imported successfully'));
  } catch (error) { next(error); }
};

export const bulkImportSyllabus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.bulkImportSyllabus(req.user!._id, req.params.id, req.body);
    res.json(ApiResponse.success(data, 'Syllabus imported successfully'));
  } catch (error) { next(error); }
};
