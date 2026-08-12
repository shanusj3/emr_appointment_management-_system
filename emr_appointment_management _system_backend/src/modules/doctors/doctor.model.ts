import mongoose, { Schema, Document } from 'mongoose';

export interface ISessionTiming {
  day: string;
  start: string;
  end: string;
}

export interface IBreakTiming {
  start: string;
  end: string;
}

export interface IDoctor extends Document {
  firstName: string;
  lastName: string;
  specialty: string;
  departmentId?: mongoose.Types.ObjectId;
  room: string;
  phone: string;
  email?: string;
  qualification?: string;
  experience?: number;
  workingDays: string[];
  sessionTimings: ISessionTiming[];
  breakTimings: IBreakTiming[];
  slotDuration: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema: Schema = new Schema(
  {
    firstName:    { type: String, required: true, trim: true },
    lastName:     { type: String, required: true, trim: true },
    specialty:    { type: String, required: true, trim: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    room:         { type: String, required: true, trim: true },
    phone:        { type: String, required: true, trim: true },
    email:        { type: String, trim: true, lowercase: true },
    qualification:{ type: String, trim: true },
    experience:   { type: Number, min: 0 },
    workingDays:  [{ type: String }],
    sessionTimings: [
      {
        day:   { type: String, required: true },
        start: { type: String, required: true },
        end:   { type: String, required: true },
      },
    ],
    breakTimings: [
      {
        start: { type: String, required: true },
        end:   { type: String, required: true },
      },
    ],
    slotDuration: { type: Number, required: true, default: 15, min: 5 },
    isActive:     { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

DoctorSchema.virtual('name').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Performance indexes
DoctorSchema.index({ workingDays: 1 });              // filter doctors by day
DoctorSchema.index({ departmentId: 1, isActive: 1 }); // department schedule view
DoctorSchema.index({ isActive: 1 });                  // default active-only list

export const Doctor = mongoose.model<IDoctor>('Doctor', DoctorSchema);
