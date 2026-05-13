import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import {
  getAllCategoriesHandler,
  getCategoryByIdHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from './categories.controller';

const router = Router();

router.use(requireAuth);

router.get('/', getAllCategoriesHandler);
router.get('/:id', getCategoryByIdHandler);
router.post('/', requireAdmin, createCategoryHandler);
router.put('/:id', requireAdmin, updateCategoryHandler);
router.delete('/:id', requireAdmin, deleteCategoryHandler);

export default router;
