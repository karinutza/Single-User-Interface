import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { getUsers, getUserById, createUser, updateUser, deactivateUser } from './users.service';

export const getUsers_ = asyncHandler(async (_req: Request, res: Response) => {
  const users = await getUsers();
  res.json(users);
});

export const getUserById_ = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  const user = await getUserById(id);
  res.json(user);
});

export const createUser_ = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, role } = req.body as {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: 'admin' | 'user';
  };
  const user = await createUser({ email, password, firstName, lastName, role });
  res.status(201).json(user);
});

export const updateUser_ = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  const { email, firstName, lastName, role, isActive } = req.body as {
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'user';
    isActive?: boolean;
  };
  const user = await updateUser(id, { email, firstName, lastName, role, isActive });
  res.json(user);
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  await deactivateUser(id);
  res.status(204).send();
});
