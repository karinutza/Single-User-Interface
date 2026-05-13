import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { listAuditLogsHandler } from './auditLog.controller';

const router = Router();

router.get('/', requireAuth, requireAdmin, listAuditLogsHandler);

export default router;
