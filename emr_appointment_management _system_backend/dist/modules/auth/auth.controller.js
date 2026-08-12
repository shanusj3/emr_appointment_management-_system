"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("./auth.service");
const response_1 = require("../../common/utils/response");
const constants_1 = require("../../common/constants");
class AuthController {
    authService = new auth_service_1.AuthService();
    setCookies(res, accessToken, refreshToken) {
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000,
        });
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }
    register = async (req, res, next) => {
        try {
            const result = await this.authService.register(req.body);
            this.setCookies(res, result.accessToken, result.refreshToken);
            return (0, response_1.sendSuccess)(res, { user: result.user }, 'User registered successfully', constants_1.HTTP_STATUS.CREATED);
        }
        catch (err) {
            next(err);
        }
    };
    login = async (req, res, next) => {
        try {
            const result = await this.authService.login(req.body);
            this.setCookies(res, result.accessToken, result.refreshToken);
            return (0, response_1.sendSuccess)(res, { user: result.user }, 'Login successful');
        }
        catch (err) {
            next(err);
        }
    };
    refreshToken = async (req, res, next) => {
        try {
            const token = req.cookies?.refreshToken || req.body.refreshToken;
            const result = await this.authService.refreshToken(token);
            this.setCookies(res, result.accessToken, result.refreshToken);
            return (0, response_1.sendSuccess)(res, null, 'Token refreshed successfully');
        }
        catch (err) {
            next(err);
        }
    };
    logout = async (req, res, next) => {
        try {
            const token = req.cookies?.refreshToken || req.body.refreshToken;
            if (token) {
                await this.authService.logout(token, req.user?.id || '', req.user?.name || 'Unknown', req.user?.role || 'Unknown');
            }
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');
            return (0, response_1.sendSuccess)(res, null, 'Logged out successfully');
        }
        catch (err) {
            next(err);
        }
    };
    me = async (req, res, next) => {
        try {
            return (0, response_1.sendSuccess)(res, req.user, 'Current user profile retrieved');
        }
        catch (err) {
            next(err);
        }
    };
}
exports.AuthController = AuthController;
