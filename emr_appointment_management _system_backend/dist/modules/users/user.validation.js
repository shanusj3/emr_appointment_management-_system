"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserSchema = exports.createUserSchema = void 0;
const zod_1 = require("zod");
exports.createUserSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    role: zod_1.z.enum(['receptionist', 'doctor']),
    phone: zod_1.z.string().optional(),
    doctorId: zod_1.z.string().optional(),
});
exports.updateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    role: zod_1.z.enum(['receptionist', 'doctor']).optional(),
    phone: zod_1.z.string().optional(),
    password: zod_1.z.string().min(6).optional(),
    doctorId: zod_1.z.string().optional(),
});
