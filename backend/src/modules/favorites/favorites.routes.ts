import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { validateBody, validateParams } from '../../utils/validate';
import { entryIdParam } from '../../utils/schemas';
import { addFavoriteSchema } from './favorites.schemas';
import { favoritesController } from './favorites.controller';

const router = Router();

router.use(requireAuth);

router.get('/',             favoritesController.getMyFavorites);
router.post('/',            validateBody(addFavoriteSchema), favoritesController.addFavorite);
router.delete('/:entryId',  validateParams(entryIdParam), favoritesController.removeFavorite);

export default router;
