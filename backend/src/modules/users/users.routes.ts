import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { getUsers, getUserById, createUser, updateUser, deleteUser } from './users.controller';

const router = Router();

router.use(requireAuth);

router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/', requireAdmin, createUser);
router.put('/:id', requireAdmin, updateUser);
router.delete('/:id', requireAdmin, deleteUser);

export default router;
