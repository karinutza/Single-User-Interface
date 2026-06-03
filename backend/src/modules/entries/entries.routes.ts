import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateBody, validateParams } from '../../utils/validate';
import { idParam } from '../../utils/schemas';
import { createEntrySchema, updateEntrySchema } from './entries.schemas';
import { entriesController } from './entries.controller';

const router = Router();

router.get('/',     entriesController.getAllEntries);
router.get('/:id',  validateParams(idParam), entriesController.getEntryById);
router.post('/',    requireAuth, requireAdmin, validateBody(createEntrySchema), entriesController.createEntry);
router.put('/:id',  requireAuth, requireAdmin, validateParams(idParam), validateBody(updateEntrySchema), entriesController.updateEntry);
router.delete('/:id', requireAuth, requireAdmin, validateParams(idParam), entriesController.deleteEntry);

export default router;
