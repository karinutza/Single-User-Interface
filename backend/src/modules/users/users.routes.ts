import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { getUsers_, getUserById_, createUser_, updateUser_, deleteUser } from './users.controller';

const router = Router();

router.use(requireAuth);

router.get('/', getUsers_);
router.get('/:id', getUserById_);
router.post('/', requireAdmin, createUser_);
router.put('/:id', requireAdmin, updateUser_);
router.delete('/:id', requireAdmin, deleteUser);

export default router;
