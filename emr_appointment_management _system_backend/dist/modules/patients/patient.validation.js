"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchPatientSchema = exports.updatePatientSchema = exports.createPatientSchema = void 0;
const zod_1 = require("zod");
const mobileRegex = /^[+\d][\d\s\-()]{7,19}$/;
exports.createPatientSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name is required').max(150),
    mobile: zod_1.z.string().regex(mobileRegex, 'Invalid mobile number'),
    email: zod_1.z.string().email('Invalid email').optional().or(zod_1.z.literal('')),
    gender: zod_1.z.enum(['Male', 'Female', 'Other']).optional(),
    dateOfBirth: zod_1.z.string().optional(), // ISO date string
    bloodGroup: zod_1.z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
    address: zod_1.z.string().max(300).optional(),
    allergies: zod_1.z.array(zod_1.z.string().max(100)).optional(),
    emergencyContactName: zod_1.z.string().max(150).optional(),
    emergencyContactPhone: zod_1.z.string().max(20).optional(),
    emergencyContactRelation: zod_1.z.string().max(80).optional(),
});
exports.updatePatientSchema = exports.createPatientSchema.partial().extend({
    isActive: zod_1.z.boolean().optional(),
});
exports.searchPatientSchema = zod_1.z.object({
    q: zod_1.z.string().min(1).optional(),
    mobile: zod_1.z.string().optional(),
    mrn: zod_1.z.string().optional(),
    page: zod_1.z.string().optional(),
    limit: zod_1.z.string().optional(),
});
