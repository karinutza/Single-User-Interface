import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import {
  getAllEntriesHandler,
  getEntryByIdHandler,
  createEntryHandler,
  updateEntryHandler,
  deleteEntryHandler,
} from './entries.controller';

const router = Router();

router.use(requireAuth);

router.get('/', getAllEntriesHandler);
router.get('/:id', getEntryByIdHandler);
router.post('/', requireAdmin, createEntryHandler);
router.put('/:id', requireAdmin, updateEntryHandler);
router.delete('/:id', requireAdmin, deleteEntryHandler);

export default router;
