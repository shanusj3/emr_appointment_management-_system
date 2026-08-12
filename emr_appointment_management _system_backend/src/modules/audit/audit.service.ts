import { AuditLog, AuditAction } from './audit.model';
import { logger } from '../../config/logger';

interface LogParams {
  userId: string;
  userName: string;
  userRole: string;
  action: AuditAction;
  entity: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, any>;
}

/**
 * Fire-and-forget audit logger. Never throws — errors are only logged.
 */
export const auditLog = (params: LogParams): void => {
  AuditLog.create(params).catch((err) => {
    logger.error('Failed to write audit log', { params, err });
  });
};

export class AuditService {
  public async getLogs(opts: {
    userId?: string;
    action?: string;
    entity?: string;
    dateFrom?: string;
    dateTo?: string;
    page: number;
    limit: number;
  }) {
    const { userId, action, entity, dateFrom, dateTo, page, limit } = opts;
    const query: Record<string, any> = {};

    if (userId) query.userId = userId;
    if (action) query.action = action;
    if (entity) query.entity = entity;
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const totalItems = await AuditLog.countDocuments(query);
    const items = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return { items, totalItems, page, limit };
  }
}
