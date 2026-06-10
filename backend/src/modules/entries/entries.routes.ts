import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateBody, validateParams } from '../../utils/validate';
import { idParam } from '../../utils/schemas';
import { createEntrySchema, updateEntrySchema } from './entries.schemas';
import { entriesController } from './entries.controller';

const router = Router();

// Logo bytes go straight to MSSQL, so keep the upload in memory. 1 MB cap (logos are small).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1 * 1024 * 1024 },
});

router.get('/',     entriesController.getAllEntries);
router.get('/:id',  validateParams(idParam), entriesController.getEntryById);
router.post('/',    requireAuth, requireAdmin, validateBody(createEntrySchema), entriesController.createEntry);
router.put('/:id',  requireAuth, requireAdmin, validateParams(idParam), validateBody(updateEntrySchema), entriesController.updateEntry);
router.delete('/:id', requireAuth, requireAdmin, validateParams(idParam), entriesController.deleteEntry);

// Logo upload/serve/remove. GET is public so <img src> can load it without a Bearer token.
router.get('/:id/logo', validateParams(idParam), entriesController.getEntryLogo);
router.post('/:id/logo', requireAuth, requireAdmin, validateParams(idParam), upload.single('logo'), entriesController.uploadEntryLogo);
router.delete('/:id/logo', requireAuth, requireAdmin, validateParams(idParam), entriesController.deleteEntryLogo);

export default router;
