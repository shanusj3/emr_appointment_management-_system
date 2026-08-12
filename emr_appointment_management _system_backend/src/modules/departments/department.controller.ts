import { Request, Response, NextFunction } from 'express';
import { DepartmentService } from './department.service';
import { sendSuccess } from '../../common/utils/response';
import { HTTP_STATUS } from '../../common/constants';

const service = new DepartmentService();

export const getDepartments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const data = await service.getAll(includeInactive);
    sendSuccess(res, data, 'Departments retrieved successfully');
  } catch (err) { next(err); }
};

export const getDepartmentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.getById(req.params.id!);
    sendSuccess(res, data, 'Department retrieved successfully');
  } catch (err) { next(err); }
};

export const createDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.create(req.body);
    sendSuccess(res, data, 'Department created successfully', HTTP_STATUS.CREATED);
  } catch (err) { next(err); }
};

export const updateDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.update(req.params.id!, req.body);
    sendSuccess(res, data, 'Department updated successfully');
  } catch (err) { next(err); }
};

export const deleteDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await service.delete(req.params.id!);
    sendSuccess(res, null, 'Department deleted successfully');
  } catch (err) { next(err); }
};
