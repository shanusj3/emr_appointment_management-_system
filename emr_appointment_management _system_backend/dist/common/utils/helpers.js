"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sleep = exports.sanitizeObject = exports.generateId = void 0;
const generateId = (prefix = 'id') => {
    const randomStr = Math.random().toString(36).substring(2, 9);
    const timestamp = Date.now().toString(36);
    return `${prefix}_${timestamp}${randomStr}`;
};
exports.generateId = generateId;
const sanitizeObject = (obj, keysToRemove) => {
    const copy = { ...obj };
    for (const key of keysToRemove) {
        delete copy[key];
    }
    return copy;
};
exports.sanitizeObject = sanitizeObject;
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
exports.sleep = sleep;
