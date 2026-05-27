import { z } from 'zod';

export const addFavoriteSchema = z.object({
  entryId: z.number().int().positive(),
});
