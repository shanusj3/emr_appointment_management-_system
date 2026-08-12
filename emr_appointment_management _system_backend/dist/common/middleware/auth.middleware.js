"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRoles = exports.authenticateToken = void 0;
const jwt_1 = require("../utils/jwt");
const errors_1 = require("../errors");
const authenticateToken = (req, _res, next) => {
    // Accept token from Authorization header (Bearer <token>) or from httpOnly cookie
    let token;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }
    else if (req.cookies?.accessToken) {
        token = req.cookies.accessToken;
    }
    if (!token) {
        return next(new errors_1.UnauthorizedError('Access token is missing'));
    }
    try {
        const payload = (0, jwt_1.verifyToken)(token);
        req.user = payload;
        next();
    }
    catch (err) {
        return next(new errors_1.UnauthorizedError('Invalid or expired authentication token'));
    }
};
exports.authenticateToken = authenticateToken;
const authorizeRoles = (...allowedRoles) => {
    return (req, _res, next) => {
        if (!req.user) {
            return next(new errors_1.UnauthorizedError('User authentication required'));
        }
        if (!allowedRoles.includes(req.user.role)) {
            return next(new errors_1.ForbiddenError(`Forbidden: Requires one of [${allowedRoles.join(', ')}] roles`));
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
