"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const logsDir = path_1.default.resolve(process.cwd(), 'backend/logs');
if (!fs_1.default.existsSync(logsDir)) {
    fs_1.default.mkdirSync(logsDir, { recursive: true });
}
const logFilePath = path_1.default.join(logsDir, 'app.log');
exports.logger = {
    info: (message, meta) => {
        const timestamp = new Date().toISOString();
        const formatted = `[INFO] ${timestamp}: ${message} ${meta ? JSON.stringify(meta) : ''}`;
        console.log(formatted);
        fs_1.default.appendFileSync(logFilePath, formatted + '\n');
    },
    error: (message, error) => {
        const timestamp = new Date().toISOString();
        const formatted = `[ERROR] ${timestamp}: ${message} ${error?.stack || JSON.stringify(error) || ''}`;
        console.error(formatted);
        fs_1.default.appendFileSync(logFilePath, formatted + '\n');
    },
    warn: (message, meta) => {
        const timestamp = new Date().toISOString();
        const formatted = `[WARN] ${timestamp}: ${message} ${meta ? JSON.stringify(meta) : ''}`;
        console.warn(formatted);
        fs_1.default.appendFileSync(logFilePath, formatted + '\n');
    },
    getLogs: () => {
        if (!fs_1.default.existsSync(logFilePath))
            return [];
        const content = fs_1.default.readFileSync(logFilePath, 'utf-8');
        return content.split('\n').filter(Boolean).reverse().slice(0, 100);
    },
    clearLogs: () => {
        if (fs_1.default.existsSync(logFilePath)) {
            fs_1.default.writeFileSync(logFilePath, '');
        }
    }
};
