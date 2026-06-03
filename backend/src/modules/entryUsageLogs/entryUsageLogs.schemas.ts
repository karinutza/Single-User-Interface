import { z } from 'zod';

export const createEntryUsageLogSchema = z.object({
  entryId: z.number().int().positive(),
});

export const entryUsageLogQuerySchema = z.object({
  entryId: z.coerce.number().int().positive().optional(),
  userId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

export const mostUsedEntryUsageQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
