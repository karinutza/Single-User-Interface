import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { login, refresh, logout, forgotPassword, resetPassword } from './auth.service';
import { logEntry } from '../auditLogs/auditLog.service';

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const { userId, ...tokens } = await login(email, password);
  logEntry({ userId, action: 'Login', entityType: 'Auth', ipAddress: req.ip });
  res.json(tokens);
});

export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken: string };
  const result = await refresh(refreshToken);
  res.json(result);
});

export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken: string };
  await logout(refreshToken);
  res.status(204).send();
});

export const forgotPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  await forgotPassword(email);
  res.json({ message: 'If that email is registered, a reset link has been sent.' });
});

export const resetPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const { token, newPassword } = req.body as { token: string; newPassword: string };
  await resetPassword(token, newPassword);
  res.status(204).send();
});
