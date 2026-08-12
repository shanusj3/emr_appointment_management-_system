"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const user_model_1 = require("../users/user.model");
const auth_model_1 = require("./auth.model");
const hash_1 = require("../../common/utils/hash");
const jwt_1 = require("../../common/utils/jwt");
const helpers_1 = require("../../common/utils/helpers");
const errors_1 = require("../../common/errors");
const audit_service_1 = require("../audit/audit.service");
class AuthService {
    async register(dto) {
        const existing = await user_model_1.User.findOne({ email: dto.email.toLowerCase() });
        if (existing) {
            throw new errors_1.BadRequestError('Email is already registered');
        }
        const hashedPassword = await (0, hash_1.hashPassword)(dto.password);
        const role = dto.role || 'receptionist';
        const newUser = await user_model_1.User.create({
            email: dto.email.toLowerCase(),
            password: hashedPassword,
            name: dto.name,
            role,
        });
        const payload = {
            id: newUser.id,
            email: newUser.email,
            role: newUser.role,
            name: newUser.name,
        };
        const accessToken = (0, jwt_1.generateToken)(payload);
        const refreshToken = (0, helpers_1.generateId)('rf_tok');
        await auth_model_1.RefreshToken.create({
            userId: newUser.id,
            token: refreshToken,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        });
        const userClean = (0, helpers_1.sanitizeObject)(newUser.toJSON(), ['password']);
        return {
            user: userClean,
            accessToken,
            refreshToken,
        };
    }
    async login(dto) {
        const user = await user_model_1.User.findOne({ email: dto.email.toLowerCase() });
        if (!user || !user.password) {
            throw new errors_1.UnauthorizedError('Invalid email or password');
        }
        const isMatch = await (0, hash_1.comparePassword)(dto.password, user.password);
        if (!isMatch) {
            throw new errors_1.UnauthorizedError('Invalid email or password');
        }
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
            ...(user.doctorId ? { doctorId: user.doctorId.toString() } : {}),
        };
        const accessToken = (0, jwt_1.generateToken)(payload);
        const refreshToken = (0, helpers_1.generateId)('rf_tok');
        await auth_model_1.RefreshToken.create({
            userId: user.id,
            token: refreshToken,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        (0, audit_service_1.auditLog)({
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            action: 'LOGIN',
            entity: 'Auth',
            description: 'User logged in successfully',
        });
        const userClean = (0, helpers_1.sanitizeObject)(user.toJSON(), ['password']);
        return {
            user: userClean,
            accessToken,
            refreshToken,
        };
    }
    async refreshToken(refreshTokenStr) {
        if (!refreshTokenStr)
            throw new errors_1.UnauthorizedError('No refresh token provided');
        const savedToken = await auth_model_1.RefreshToken.findOne({ token: refreshTokenStr });
        if (!savedToken) {
            throw new errors_1.UnauthorizedError('Invalid refresh token');
        }
        if (savedToken.expiresAt < new Date()) {
            await auth_model_1.RefreshToken.deleteOne({ token: refreshTokenStr });
            throw new errors_1.UnauthorizedError('Refresh token expired');
        }
        const user = await user_model_1.User.findById(savedToken.userId);
        if (!user) {
            throw new errors_1.UnauthorizedError('User no longer exists');
        }
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
            ...(user.doctorId ? { doctorId: user.doctorId.toString() } : {}),
        };
        const newAccessToken = (0, jwt_1.generateToken)(payload);
        const newRefreshToken = (0, helpers_1.generateId)('rf_tok');
        // Rotate refresh token
        await auth_model_1.RefreshToken.deleteOne({ token: refreshTokenStr });
        await auth_model_1.RefreshToken.create({
            userId: user.id,
            token: newRefreshToken,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    }
    async logout(refreshTokenStr, userId, userName, userRole) {
        await auth_model_1.RefreshToken.deleteOne({ token: refreshTokenStr });
        if (userId) {
            (0, audit_service_1.auditLog)({
                userId,
                userName,
                userRole,
                action: 'LOGOUT',
                entity: 'Auth',
                description: 'User logged out',
            });
        }
        return true;
    }
}
exports.AuthService = AuthService;
