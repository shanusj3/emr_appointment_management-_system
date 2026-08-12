import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../../common/middleware/auth.middleware';
import { validateBody } from '../../common/middleware/validate.middleware';
import { createPatientSchema, updatePatientSchema } from './patient.validation';
import {
  searchPatients,
  getPatientById,
  getPatientByMrn,
  createPatient,
  updatePatient,
  deactivatePatient,
} from './patient.controller';

const router = Router();

// All patient routes require authentication
router.use(authenticateToken);

// GET /patients?q=...&mobile=...&mrn=... — receptionist, superadmin, doctor
router.get('/', searchPatients);

// GET /patients/mrn/:mrn
router.get('/mrn/:mrn', getPatientByMrn);

// GET /patients/:id
router.get('/:id', getPatientById);

// POST /patients — receptionist + superadmin
router.post(
  '/',
  authorizeRoles('superadmin', 'receptionist'),
  validateBody(createPatientSchema),
  createPatient
);

// PUT /patients/:id — receptionist + superadmin
router.put(
  '/:id',
  authorizeRoles('superadmin', 'receptionist'),
  validateBody(updatePatientSchema),
  updatePatient
);

// DELETE /patients/:id (soft deactivate) — superadmin only
router.delete('/:id', authorizeRoles('superadmin'), deactivatePatient);

export default router;
