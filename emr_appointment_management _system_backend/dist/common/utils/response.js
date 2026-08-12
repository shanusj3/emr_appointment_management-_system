"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPaginated = exports.sendError = exports.sendSuccess = void 0;
const constants_1 = require("../constants");
const sendSuccess = (res, data, message = 'Request successful', statusCode = constants_1.HTTP_STATUS.OK, meta) => {
    const response = {
        success: true,
        message,
        data,
        meta,
    };
    return res.status(statusCode).json(response);
};
exports.sendSuccess = sendSuccess;
const sendError = (res, message = 'An error occurred', statusCode = constants_1.HTTP_STATUS.INTERNAL_SERVER_ERROR, errors) => {
    const response = {
        success: false,
        message,
        errors,
    };
    return res.status(statusCode).json(response);
};
exports.sendError = sendError;
const sendPaginated = (res, items, totalItems, page, limit, message = 'Data retrieved successfully') => {
    const totalPages = Math.ceil(totalItems / limit) || 1;
    return (0, exports.sendSuccess)(res, items, message, constants_1.HTTP_STATUS.OK, {
        page,
        limit,
        totalItems,
        totalPages,
    });
};
exports.sendPaginated = sendPaginated;
