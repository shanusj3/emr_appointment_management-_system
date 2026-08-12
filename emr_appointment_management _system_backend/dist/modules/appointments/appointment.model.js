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
exports.Appointment = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const AppointmentSchema = new mongoose_1.Schema({
    patient: { type: String }, // optional now, ideally should use patientId
    patientId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Patient' },
    mrn: { type: String },
    doctorId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    departmentId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Department' },
    date: { type: String, required: true },
    time: { type: String, required: true },
    reason: { type: String, required: true },
    notes: { type: String },
    status: {
        type: String,
        enum: ['Scheduled', 'Arrived', 'In Consultation', 'Completed', 'Cancelled'],
        default: 'Scheduled',
    },
    cancelledAt: { type: Date },
    completedAt: { type: Date },
}, {
    timestamps: true,
});
// Concurrency handling: Prevent double booking by unique index on doctor, date, and time
// This satisfies the "If two users attempt to book the same slot simultaneously, only one booking should succeed" requirement
// by throwing a MongoDB duplicate key error (code 11000) on concurrent inserts.
AppointmentSchema.index({ doctorId: 1, date: 1, time: 1 }, { unique: true, partialFilterExpression: { status: { $ne: 'Cancelled' } } });
// Performance indexes: avoid full collection scans on common filter combinations
AppointmentSchema.index({ date: 1, status: 1 }); // list by date + status filter
AppointmentSchema.index({ doctorId: 1, date: 1, status: 1 }); // doctor's daily schedule view
AppointmentSchema.index({ departmentId: 1, date: 1 }); // department schedule filter
AppointmentSchema.index({ patientId: 1 }); // patient appointment history
exports.Appointment = mongoose_1.default.model('Appointment', AppointmentSchema);
