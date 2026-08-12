"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Doctor = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const DoctorSchema = new mongoose_1.Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    departmentId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Department' },
    room: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    qualification: { type: String, trim: true },
    experience: { type: Number, min: 0 },
    workingDays: [{ type: String }],
    sessionTimings: [
        {
            day: { type: String, required: true },
            start: { type: String, required: true },
            end: { type: String, required: true },
        },
    ],
    breakTimings: [
        {
            start: { type: String, required: true },
            end: { type: String, required: true },
        },
    ],
    slotDuration: { type: Number, required: true, default: 15, min: 5 },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
DoctorSchema.virtual('name').get(function () {
    return `${this.firstName} ${this.lastName}`;
});
// Performance indexes
DoctorSchema.index({ workingDays: 1 }); // filter doctors by day
DoctorSchema.index({ departmentId: 1, isActive: 1 }); // department schedule view
DoctorSchema.index({ isActive: 1 }); // default active-only list
exports.Doctor = mongoose_1.default.model('Doctor', DoctorSchema);
