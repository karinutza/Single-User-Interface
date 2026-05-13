import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';

export const getUsers = asyncHandler(async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' });
});

export const getUserById = asyncHandler(async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' });
});

export const createUser = asyncHandler(async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' });
});

export const updateUser = asyncHandler(async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' });
});

export const deleteUser = asyncHandler(async (_req: Request, res: Response) => {
  res.status(501).json({ error: 'Not implemented' });
});
