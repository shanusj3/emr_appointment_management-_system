import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validateBody } from '../../common/middleware/validate.middleware';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.validation';
import { authenticateToken } from '../../common/middleware/auth.middleware';

const router = Router();
const controller = new AuthController();

router.post('/register', validateBody(registerSchema), controller.register);
router.post('/login', validateBody(loginSchema), controller.login);
router.post('/refresh-token', validateBody(refreshTokenSchema), controller.refreshToken);
router.post('/logout', authenticateToken, controller.logout);
router.get('/me', authenticateToken, controller.me);

export default router;
