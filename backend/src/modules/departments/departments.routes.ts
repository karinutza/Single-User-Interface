import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import {
  getAllDepartmentsHandler,
  getDepartmentByIdHandler,
  createDepartmentHandler,
  updateDepartmentHandler,
  deleteDepartmentHandler,
} from './departments.controller';

const router = Router();

router.use(requireAuth);

router.get('/', getAllDepartmentsHandler);
router.get('/:id', getDepartmentByIdHandler);
router.post('/', requireAdmin, createDepartmentHandler);
router.put('/:id', requireAdmin, updateDepartmentHandler);
router.delete('/:id', requireAdmin, deleteDepartmentHandler);

export default router;
