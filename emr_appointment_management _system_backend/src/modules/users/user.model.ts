import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  role: 'superadmin' | 'receptionist' | 'doctor';
  phone?: string;
  doctorId?: mongoose.Types.ObjectId; // Reference to Doctor details if role is 'doctor'
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String }, // optional for future SSO, but required for local
    name: { type: String, required: true },
    role: { type: String, enum: ['superadmin', 'receptionist', 'doctor'], required: true },
    phone: { type: String },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor' },
  },
  {
    timestamps: true,
  }
);

// Remove password from JSON representation
UserSchema.set('toJSON', {
  transform: function (doc, ret, options) {
    delete ret.password;
    return ret;
  },
});

export const User = mongoose.model<IUser>('User', UserSchema);
