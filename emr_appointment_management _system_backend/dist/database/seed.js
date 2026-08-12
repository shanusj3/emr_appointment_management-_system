"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureAdminUser = void 0;
const user_model_1 = require("../modules/users/user.model");
const hash_1 = require("../common/utils/hash");
const logger_1 = require("../config/logger");
const env_1 = require("../config/env");
const ensureAdminUser = async () => {
    try {
        const existingAdmin = await user_model_1.User.findOne({ role: 'superadmin' });
        if (existingAdmin) {
            logger_1.logger.info(`Admin user already exists: ${existingAdmin.email}`);
            return;
        }
        logger_1.logger.info('No admin user found. Creating default admin from environment config...');
        const hashedPassword = await (0, hash_1.hashPassword)(env_1.env.ADMIN_PASSWORD);
        await user_model_1.User.create({
            email: env_1.env.ADMIN_EMAIL,
            password: hashedPassword,
            name: env_1.env.ADMIN_NAME,
            role: 'superadmin',
        });
        logger_1.logger.info(`Admin user created successfully: ${env_1.env.ADMIN_EMAIL}`);
    }
    catch (error) {
        logger_1.logger.error('Failed to ensure admin user exists:', error);
        throw error;
    }
};
exports.ensureAdminUser = ensureAdminUser;
