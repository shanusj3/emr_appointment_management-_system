"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = exports.auditLog = void 0;
const audit_model_1 = require("./audit.model");
const logger_1 = require("../../config/logger");
/**
 * Fire-and-forget audit logger. Never throws — errors are only logged.
 */
const auditLog = (params) => {
    audit_model_1.AuditLog.create(params).catch((err) => {
        logger_1.logger.error('Failed to write audit log', { params, err });
    });
};
exports.auditLog = auditLog;
class AuditService {
    async getLogs(opts) {
        const { userId, action, entity, dateFrom, dateTo, page, limit } = opts;
        const query = {};
        if (userId)
            query.userId = userId;
        if (action)
            query.action = action;
        if (entity)
            query.entity = entity;
        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom)
                query.createdAt.$gte = new Date(dateFrom);
            if (dateTo) {
                const end = new Date(dateTo);
                end.setHours(23, 59, 59, 999);
                query.createdAt.$lte = end;
            }
        }
        const totalItems = await audit_model_1.AuditLog.countDocuments(query);
        const items = await audit_model_1.AuditLog.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();
        return { items, totalItems, page, limit };
    }
}
exports.AuditService = AuditService;
