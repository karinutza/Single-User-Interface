import { z } from 'zod';

const roleEnum = z.enum(['admin', 'user']);

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  role: roleEnum.optional(),
  jobTitle: z.string().max(100).optional(),
  phoneNumber: z.string().max(20).optional(),
  departmentId: z.number().int().positive().optional(),
});

export const updateUserSchema = z.object({
  email: z.string().email().optional(),
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  role: roleEnum.optional(),
  isActive: z.boolean().optional(),
  jobTitle: z.string().max(100).nullable().optional(),
  phoneNumber: z.string().max(20).nullable().optional(),
  departmentId: z.number().int().positive().nullable().optional(),
});

export const changePasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
