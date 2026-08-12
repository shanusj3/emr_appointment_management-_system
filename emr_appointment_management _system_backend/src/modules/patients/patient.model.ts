import mongoose, { Schema, Document } from 'mongoose';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type Gender = 'Male' | 'Female' | 'Other';

export interface IPatient extends Document {
  mrn: string;          // e.g. P000001 — auto-generated, unique
  name: string;
  mobile: string;
  email?: string;
  gender?: Gender;
  dateOfBirth?: Date;
  bloodGroup?: BloodGroup;
  address?: string;
  allergies?: string[];
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Separate counter document to guarantee unique sequential MRNs
const CounterSchema = new Schema({ _id: String, seq: { type: Number, default: 0 } });
export const MRNCounter = mongoose.model('MRNCounter', CounterSchema);

const PatientSchema: Schema = new Schema(
  {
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
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: age from dateOfBirth
PatientSchema.virtual('age').get(function (this: IPatient) {
  if (!this.dateOfBirth) return null;
  const dob = this.dateOfBirth instanceof Date ? this.dateOfBirth : new Date(this.dateOfBirth as string | number | Date);
  const ageDiff = Date.now() - dob.getTime();
  return Math.floor(ageDiff / (1000 * 60 * 60 * 24 * 365.25));
});

// Auto-generate MRN before saving new patient
PatientSchema.pre('save', async function () {
  const doc = this as any;
  if (!doc.isNew || doc.mrn) {
    return;
  }
  
  const counter = await MRNCounter.findByIdAndUpdate(
    'patient_mrn',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  
  doc.mrn = `P${String(counter.seq).padStart(6, '0')}`;
});

// Text search index on name and mobile
PatientSchema.index({ name: 'text', mobile: 'text', mrn: 'text' });

export const Patient = mongoose.model<IPatient>('Patient', PatientSchema);
