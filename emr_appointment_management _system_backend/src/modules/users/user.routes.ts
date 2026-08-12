import { Router } from 'express';
import { UserController } from './user.controller';
import { validateBody } from '../../common/middleware/validate.middleware';
import { createUserSchema, updateUserSchema } from './user.validation';
import { authenticateToken, authorizeRoles } from '../../common/middleware/auth.middleware';

const router = Router();
const controller = new UserController();

// All user routes require authentication
router.use(authenticateToken);

// GET all users — admin only
router.get('/', authorizeRoles('superadmin'), controller.getUsers);
// GET single user — admin only
router.get('/:id', authorizeRoles('superadmin'), controller.getUserById);
// POST create user (receptionist/doctor) — admin only
router.post('/', authorizeRoles('superadmin'), validateBody(createUserSchema), controller.createUser);
// PUT update user — admin only
router.put('/:id', authorizeRoles('superadmin'), validateBody(updateUserSchema), controller.updateUser);
// DELETE user — admin only
router.delete('/:id', authorizeRoles('superadmin'), controller.deleteUser);

export default router;
