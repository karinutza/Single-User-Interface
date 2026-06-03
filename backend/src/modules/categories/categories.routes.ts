import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateBody, validateParams } from '../../utils/validate';
import { idParam } from '../../utils/schemas';
import { createCategorySchema, updateCategorySchema } from './categories.schemas';
import {
  getAllCategoriesHandler,
  getCategoryByIdHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from './categories.controller';

const router = Router();

router.get('/',     getAllCategoriesHandler);
router.get('/:id',  validateParams(idParam), getCategoryByIdHandler);
router.post('/',    requireAuth, requireAdmin, validateBody(createCategorySchema), createCategoryHandler);
router.put('/:id',  requireAuth, requireAdmin, validateParams(idParam), validateBody(updateCategorySchema), updateCategoryHandler);
router.delete('/:id', requireAuth, requireAdmin, validateParams(idParam), deleteCategoryHandler);

export default router;
