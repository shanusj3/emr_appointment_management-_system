"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const errors_1 = require("../errors");
const response_1 = require("../utils/response");
const logger_1 = require("../../config/logger");
const errorHandler = (err, _req, res, _next) => {
    if (err instanceof errors_1.AppError) {
        logger_1.logger.warn(`Handled AppError [${err.statusCode}]: ${err.message}`, err.errors);
        return (0, response_1.sendError)(res, err.message, err.statusCode, err.errors);
    }
    logger_1.logger.error('Unhandled Internal Server Error', err);
    return (0, response_1.sendError)(res, process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message, 500);
};
exports.errorHandler = errorHandler;
