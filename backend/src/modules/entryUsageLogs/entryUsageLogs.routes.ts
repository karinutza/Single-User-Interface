import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { optionalAuth } from '../../middlewares/optionalAuth';
import { validateBody, validateQuery } from '../../utils/validate';
import { entryUsageLogsController } from './entryUsageLogs.controller';
import {
  createEntryUsageLogSchema,
  entryUsageLogQuerySchema,
  mostUsedEntryUsageQuerySchema,
} from './entryUsageLogs.schemas';

const router = Router();

router.get(
  '/most-used',
  requireAuth,
  requireAdmin,
  validateQuery(mostUsedEntryUsageQuerySchema),
  entryUsageLogsController.getMostUsedEntryUsageLogs
);
router.get('/',  requireAuth, requireAdmin, validateQuery(entryUsageLogQuerySchema), entryUsageLogsController.getAllEntryUsageLogs);
router.post('/', optionalAuth, validateBody(createEntryUsageLogSchema), entryUsageLogsController.createEntryUsageLog);

export default router;
