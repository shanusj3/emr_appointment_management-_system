import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['receptionist', 'doctor']),
  phone: z.string().optional(),
  doctorId: z.string().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(['receptionist', 'doctor']).optional(),
  phone: z.string().optional(),
  password: z.string().min(6).optional(),
  doctorId: z.string().optional(),
});
