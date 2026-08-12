import { z } from 'zod';

const mobileRegex = /^[+\d][\d\s\-()]{7,19}$/;

export const createPatientSchema = z.object({
  name: z.string().min(2, 'Name is required').max(150),
  mobile: z.string().regex(mobileRegex, 'Invalid mobile number'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  dateOfBirth: z.string().optional(),           // ISO date string
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  address: z.string().max(300).optional(),
  allergies: z.array(z.string().max(100)).optional(),
  emergencyContactName: z.string().max(150).optional(),
  emergencyContactPhone: z.string().max(20).optional(),
  emergencyContactRelation: z.string().max(80).optional(),
});

export const updatePatientSchema = createPatientSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const searchPatientSchema = z.object({
  q: z.string().min(1).optional(),
  mobile: z.string().optional(),
  mrn: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export type CreatePatientDTO = z.infer<typeof createPatientSchema>;
export type UpdatePatientDTO = z.infer<typeof updatePatientSchema>;
