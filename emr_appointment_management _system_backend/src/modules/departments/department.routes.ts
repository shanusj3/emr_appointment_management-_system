import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../../common/middleware/auth.middleware';
import { validateBody } from '../../common/middleware/validate.middleware';
import { createDepartmentSchema, updateDepartmentSchema } from './department.validation';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from './department.controller';

const router = Router();

// All department routes require authentication
router.use(authenticateToken);

// GET /departments — all authenticated roles can read
router.get('/', getDepartments);
router.get('/:id', getDepartmentById);

// POST/PUT/DELETE — superadmin only
router.post('/', authorizeRoles('superadmin'), validateBody(createDepartmentSchema), createDepartment);
router.put('/:id', authorizeRoles('superadmin'), validateBody(updateDepartmentSchema), updateDepartment);
router.delete('/:id', authorizeRoles('superadmin'), deleteDepartment);

export default router;
