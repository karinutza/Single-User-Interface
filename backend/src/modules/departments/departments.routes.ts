import { Router } from 'express';
import multer from 'multer';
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
  uploadDepartmentLogoHandler,
  getDepartmentLogoHandler,
  deleteDepartmentLogoHandler,
} from './departments.controller';

const router = Router();

// Logo bytes go straight to MSSQL, so keep the upload in memory. 1 MB cap (logos are small).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1 * 1024 * 1024 },
});

router.get('/',     getAllDepartmentsHandler);
router.get('/:id',  validateParams(idParam), getDepartmentByIdHandler);
router.post('/',    requireAuth, requireAdmin, validateBody(createDepartmentSchema), createDepartmentHandler);
router.put('/:id',  requireAuth, requireAdmin, validateParams(idParam), validateBody(updateDepartmentSchema), updateDepartmentHandler);
router.delete('/:id', requireAuth, requireAdmin, validateParams(idParam), deleteDepartmentHandler);

// Logo upload/serve/remove. GET is public so <img src> can load it without a Bearer token.
router.get('/:id/logo', validateParams(idParam), getDepartmentLogoHandler);
router.post('/:id/logo', requireAuth, requireAdmin, validateParams(idParam), upload.single('logo'), uploadDepartmentLogoHandler);
router.delete('/:id/logo', requireAuth, requireAdmin, validateParams(idParam), deleteDepartmentLogoHandler);

export default router;
