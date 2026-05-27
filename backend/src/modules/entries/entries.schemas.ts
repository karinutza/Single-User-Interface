import { z } from 'zod';

export const createEntrySchema = z.object({
  name: z.string().min(1).max(200),
  targetUrl: z.string().url(),
  entryType: z.string().min(1).max(50),
  departmentId: z.number().int().positive(),
  description: z.string().max(1000).optional(),
  logoUrl: z.string().url().optional(),
  categoryId: z.number().int().positive().optional(),
});

export const updateEntrySchema = createEntrySchema.partial();
