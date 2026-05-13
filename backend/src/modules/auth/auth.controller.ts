import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { login } from './auth.service';

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body as { username: string; password: string };
  const token = await login(username, password);
  res.json({ token });
});
