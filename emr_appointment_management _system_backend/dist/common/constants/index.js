"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASSET_TYPES = exports.TICKET_PRIORITY = exports.TICKET_STATUS = exports.USER_ROLES = exports.HTTP_STATUS = void 0;
exports.HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
};
exports.USER_ROLES = {
    ADMIN: 'admin',
    MANAGER: 'manager',
    USER: 'user',
};
exports.TICKET_STATUS = {
    OPEN: 'open',
    IN_PROGRESS: 'in_progress',
    RESOLVED: 'resolved',
    CLOSED: 'closed',
};
exports.TICKET_PRIORITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent',
};
exports.ASSET_TYPES = {
    HARDWARE: 'hardware',
    SOFTWARE: 'software',
    DOCUMENT: 'document',
    MEDIA: 'media',
    OTHER: 'other',
};
