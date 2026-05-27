import { z } from 'zod';

export const idParam = z.object({
  id: z.string().regex(/^\d+$/, 'ID must be a positive integer'),
});

export const entryIdParam = z.object({
  entryId: z.string().regex(/^\d+$/, 'ID must be a positive integer'),
});
