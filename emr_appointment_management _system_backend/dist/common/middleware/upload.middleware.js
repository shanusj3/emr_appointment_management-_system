"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMiddleware = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const env_1 = require("../../config/env");
const errors_1 = require("../errors");
const uploadDir = path_1.default.resolve(process.cwd(), env_1.env.UPLOAD_DIR);
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
});
exports.uploadMiddleware = (0, multer_1.default)({
    storage,
    limits: { fileSize: env_1.env.MAX_FILE_SIZE },
    fileFilter: (_req, file, cb) => {
        // Allow images, documents, pdfs, audio, zip
        const allowed = /jpeg|jpg|png|gif|svg|pdf|txt|csv|json|doc|docx|zip/;
        const ext = path_1.default.extname(file.originalname).toLowerCase().replace('.', '');
        if (allowed.test(ext)) {
            cb(null, true);
        }
        else {
            cb(new errors_1.BadRequestError(`File type .${ext} is not allowed`));
        }
    },
});
