"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const audit_service_1 = require("./audit.service");
const response_1 = require("../../common/utils/response");
const router = (0, express_1.Router)();
const service = new audit_service_1.AuditService();
router.use(auth_middleware_1.authenticateToken, (0, auth_middleware_1.authorizeRoles)('superadmin'));
router.get('/', async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(String(req.query.page || 1), 10));
        const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || 20), 10)));
        const { items, totalItems } = await service.getLogs({
            userId: req.query.userId,
            action: req.query.action,
            entity: req.query.entity,
            dateFrom: req.query.dateFrom,
            dateTo: req.query.dateTo,
            page,
            limit,
        });
        (0, response_1.sendPaginated)(res, items, totalItems, page, limit, 'Audit logs retrieved successfully');
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
