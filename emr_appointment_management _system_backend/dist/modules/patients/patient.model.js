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
exports.Patient = exports.MRNCounter = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// Separate counter document to guarantee unique sequential MRNs
const CounterSchema = new mongoose_1.Schema({ _id: String, seq: { type: Number, default: 0 } });
exports.MRNCounter = mongoose_1.default.model('MRNCounter', CounterSchema);
const PatientSchema = new mongoose_1.Schema({
    mrn: { type: String, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true, index: true },
    email: { type: String, trim: true, lowercase: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    dateOfBirth: { type: Date },
    bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    address: { type: String, trim: true },
    allergies: [{ type: String, trim: true }],
    emergencyContactName: { type: String, trim: true },
    emergencyContactPhone: { type: String, trim: true },
    emergencyContactRelation: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
// Virtual: age from dateOfBirth
PatientSchema.virtual('age').get(function () {
    if (!this.dateOfBirth)
        return null;
    const dob = this.dateOfBirth instanceof Date ? this.dateOfBirth : new Date(this.dateOfBirth);
    const ageDiff = Date.now() - dob.getTime();
    return Math.floor(ageDiff / (1000 * 60 * 60 * 24 * 365.25));
});
// Auto-generate MRN before saving new patient
PatientSchema.pre('save', async function () {
    const doc = this;
    if (!doc.isNew || doc.mrn) {
        return;
    }
    const counter = await exports.MRNCounter.findByIdAndUpdate('patient_mrn', { $inc: { seq: 1 } }, { new: true, upsert: true });
    doc.mrn = `P${String(counter.seq).padStart(6, '0')}`;
});
// Text search index on name and mobile
PatientSchema.index({ name: 'text', mobile: 'text', mrn: 'text' });
exports.Patient = mongoose_1.default.model('Patient', PatientSchema);
