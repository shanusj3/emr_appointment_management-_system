"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = require("./logger");
const env_1 = require("./env");
const connectDatabase = async () => {
    try {
        const mongoUri = env_1.env.MONGO_URI || 'mongodb+srv://<db_username>:<db_password>@around32.jphqq7d.mongodb.net/?appName=around32';
        await mongoose_1.default.connect(mongoUri);
        logger_1.logger.info('Connected to MongoDB successfully');
    }
    catch (error) {
        logger_1.logger.error('MongoDB connection error:', error);
        process.exit(1);
    }
};
exports.connectDatabase = connectDatabase;
