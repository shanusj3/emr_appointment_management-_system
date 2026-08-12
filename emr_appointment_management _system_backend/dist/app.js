"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const routes_1 = __importDefault(require("./routes"));
const error_middleware_1 = require("./common/middleware/error.middleware");
const env_1 = require("./config/env");
const database_1 = require("./config/database");
const seed_1 = require("./database/seed");
const migrations_1 = require("./database/migrations");
const logger_1 = require("./config/logger");
const createApp = () => {
    const app = (0, express_1.default)();
    const uploadDir = path_1.default.resolve(process.cwd(), env_1.env.UPLOAD_DIR);
    if (!fs_1.default.existsSync(uploadDir)) {
        fs_1.default.mkdirSync(uploadDir, { recursive: true });
    }
    app.use((0, cors_1.default)({ origin: true, credentials: true }));
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    app.use((0, cookie_parser_1.default)());
    app.use((0, morgan_1.default)('dev'));
    app.use('/uploads', express_1.default.static(uploadDir));
    (0, database_1.connectDatabase)().then(async () => {
        await (0, migrations_1.runMigrations)();
        (0, seed_1.ensureAdminUser)().catch(err => logger_1.logger.error('Admin bootstrap failed', err));
    });
    app.use('/api/v1', routes_1.default);
    app.use(error_middleware_1.errorHandler);
    return app;
};
exports.createApp = createApp;
exports.app = (0, exports.createApp)();
