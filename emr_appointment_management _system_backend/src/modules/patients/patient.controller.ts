import { Request, Response, NextFunction } from 'express';
import { PatientService } from './patient.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { HTTP_STATUS } from '../../common/constants';

const service = new PatientService();

export const searchPatients = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || 1), 10));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || 20), 10)));
    const { items, totalItems } = await service.search({
      q: req.query.q as string | undefined,
      mobile: req.query.mobile as string | undefined,
      mrn: req.query.mrn as string | undefined,
      page,
      limit,
    });
    sendPaginated(res, items, totalItems, page, limit, 'Patients retrieved successfully');
  } catch (err) { next(err); }
};

export const getPatientById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.getById(req.params.id!);
    sendSuccess(res, data, 'Patient retrieved successfully');
  } catch (err) { next(err); }
};

export const getPatientByMrn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.getByMrn(req.params.mrn!);
    sendSuccess(res, data, 'Patient retrieved successfully');
  } catch (err) { next(err); }
};

export const createPatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.create(req.body);
    sendSuccess(res, data, 'Patient created successfully', HTTP_STATUS.CREATED);
  } catch (err) { next(err); }
};

export const updatePatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await service.update(req.params.id!, req.body);
    sendSuccess(res, data, 'Patient updated successfully');
  } catch (err) { next(err); }
};

export const deactivatePatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await service.deactivate(req.params.id!);
    sendSuccess(res, null, 'Patient deactivated successfully');
  } catch (err) { next(err); }
};
