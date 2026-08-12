"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runMigrations = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = require("../config/logger");
const runMigrations = async () => {
    try {
        const db = mongoose_1.default.connection.db;
        if (!db)
            return;
        const usersCollection = db.collection('users');
        const indexes = await usersCollection.indexes();
        const hasStaleIndex = indexes.some((idx) => idx.name === 'phoneNumber_1');
        if (hasStaleIndex) {
            await usersCollection.dropIndex('phoneNumber_1');
            logger_1.logger.info('✅ Migration: Dropped stale index "phoneNumber_1" from users collection.');
        }
    }
    catch (err) {
        logger_1.logger.warn(`Migration warning: ${err.message}`);
    }
};
exports.runMigrations = runMigrations;
