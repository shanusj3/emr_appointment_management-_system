import mongoose, { Schema, Document } from 'mongoose';

export interface IAppointment extends Document {
  patient: string;
  patientId?: mongoose.Types.ObjectId;
  mrn?: string;
  doctorId: mongoose.Types.ObjectId;
  departmentId?: mongoose.Types.ObjectId;
  date: string; // 'YYYY-MM-DD'
  time: string; // 'HH:mm'
  reason: string;
  notes?: string;
  status: 'Scheduled' | 'Arrived' | 'In Consultation' | 'Completed' | 'Cancelled';
  cancelledAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema: Schema = new Schema(
  {
    patient: { type: String }, // optional now, ideally should use patientId
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient' },
    mrn: { type: String },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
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
  },
  {
    timestamps: true,
  }
);

// Concurrency handling: Prevent double booking by unique index on doctor, date, and time
// This satisfies the "If two users attempt to book the same slot simultaneously, only one booking should succeed" requirement
// by throwing a MongoDB duplicate key error (code 11000) on concurrent inserts.
AppointmentSchema.index(
  { doctorId: 1, date: 1, time: 1 }, 
  { unique: true, partialFilterExpression: { status: { $ne: 'Cancelled' } } }
);
// Performance indexes: avoid full collection scans on common filter combinations
AppointmentSchema.index({ date: 1, status: 1 });          // list by date + status filter
AppointmentSchema.index({ doctorId: 1, date: 1, status: 1 }); // doctor's daily schedule view
AppointmentSchema.index({ departmentId: 1, date: 1 });    // department schedule filter
AppointmentSchema.index({ patientId: 1 });                 // patient appointment history

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);
