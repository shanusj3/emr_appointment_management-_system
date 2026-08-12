"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
exports.env = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/emr-clinic',
    PORT: parseInt(process.env.PORT || '3000', 10),
    JWT_SECRET: process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production-12345',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    UPLOAD_DIR: process.env.UPLOAD_DIR || 'backend/uploads',
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@emr.com',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin@123',
    ADMIN_NAME: process.env.ADMIN_NAME || 'System Admin',
};
