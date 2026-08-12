import { Router, Request, Response, NextFunction } from 'express';
import { authenticateToken, authorizeRoles } from '../../common/middleware/auth.middleware';
import { AuditService } from './audit.service';
import { sendPaginated } from '../../common/utils/response';

const router = Router();
const service = new AuditService();

router.use(authenticateToken, authorizeRoles('superadmin'));

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || 1), 10));
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || 20), 10)));

    const { items, totalItems } = await service.getLogs({
      userId: req.query.userId as string | undefined,
      action: req.query.action as string | undefined,
      entity: req.query.entity as string | undefined,
      dateFrom: req.query.dateFrom as string | undefined,
      dateTo: req.query.dateTo as string | undefined,
      page,
      limit,
    });

    sendPaginated(res, items, totalItems, page, limit, 'Audit logs retrieved successfully');
  } catch (err) { next(err); }
});

export default router;
