import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../middlewares/requireAuth';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { validateBody } from '../../utils/validate';
import {
  loginSchema,
  refreshSchema,
  logoutSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.schemas';
import {
  loginHandler,
  refreshHandler,
  logoutHandler,
  forgotPasswordHandler,
  resetPasswordHandler,
} from './auth.controller';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later.' },
});

const router = Router();

router.post('/login',          loginLimiter, validateBody(loginSchema), loginHandler);
router.post('/refresh',        validateBody(refreshSchema), refreshHandler);
router.post('/logout',         validateBody(logoutSchema), logoutHandler);
router.post('/forgot-password', requireAuth, requireAdmin, validateBody(forgotPasswordSchema), forgotPasswordHandler);
router.post('/reset-password',  requireAuth, requireAdmin, validateBody(resetPasswordSchema), resetPasswordHandler);

export default router;
