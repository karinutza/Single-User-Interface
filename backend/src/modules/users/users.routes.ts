import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { getUsersHandler, getUserByIdHandler, createUserHandler, updateUserHandler, deleteUser } from './users.controller';

const router = Router();

router.use(requireAuth);

router.get('/', getUsersHandler);
router.get('/:id', getUserByIdHandler);
router.post('/', requireAdmin, createUserHandler);
router.put('/:id', requireAdmin, updateUserHandler);
router.delete('/:id', requireAdmin, deleteUser);

export default router;
