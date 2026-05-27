import { z } from 'zod';

export const createDepartmentSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  parentDepartmentId: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().optional(),
  imageUrl: z.string().url().optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();
