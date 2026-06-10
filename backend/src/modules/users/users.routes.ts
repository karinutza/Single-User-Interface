import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateBody, validateParams } from '../../utils/validate';
import { idParam } from '../../utils/schemas';
import { createUserSchema, updateUserSchema, changePasswordSchema } from './users.schemas';
import { getUsersHandler, getUserByIdHandler, createUserHandler, updateUserHandler, changeUserPasswordHandler, deleteUserHandler } from './users.controller';

const router = Router();

router.use(requireAuth);

router.get('/',     getUsersHandler);
router.get('/:id',  validateParams(idParam), getUserByIdHandler);
router.post('/',    requireAdmin, validateBody(createUserSchema), createUserHandler);
router.put('/:id',  requireAdmin, validateParams(idParam), validateBody(updateUserSchema), updateUserHandler);
router.put('/:id/password', requireAdmin, validateParams(idParam), validateBody(changePasswordSchema), changeUserPasswordHandler);
router.delete('/:id', requireAdmin, validateParams(idParam), deleteUserHandler);

export default router;
