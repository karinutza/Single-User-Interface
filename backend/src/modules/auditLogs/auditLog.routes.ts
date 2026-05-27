import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateQuery } from '../../utils/validate';
import { auditLogQuerySchema } from './auditLog.schemas';
import { listAuditLogsHandler } from './auditLog.controller';

const router = Router();

router.get('/', requireAuth, requireAdmin, validateQuery(auditLogQuerySchema), listAuditLogsHandler);

export default router;
