import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateBody, validateParams } from '../../utils/validate';
import { idParam } from '../../utils/schemas';
import { createDepartmentSchema, updateDepartmentSchema } from './departments.schemas';
import {
  getAllDepartmentsHandler,
  getDepartmentByIdHandler,
  createDepartmentHandler,
  updateDepartmentHandler,
  deleteDepartmentHandler,
} from './departments.controller';

const router = Router();

router.use(requireAuth);

router.get('/',     getAllDepartmentsHandler);
router.get('/:id',  validateParams(idParam), getDepartmentByIdHandler);
router.post('/',    requireAdmin, validateBody(createDepartmentSchema), createDepartmentHandler);
router.put('/:id',  requireAdmin, validateParams(idParam), validateBody(updateDepartmentSchema), updateDepartmentHandler);
router.delete('/:id', requireAdmin, validateParams(idParam), deleteDepartmentHandler);

export default router;
