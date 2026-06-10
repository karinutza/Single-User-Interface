import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { getUsers, getUserById, createUser, updateUser, changeUserPassword, deleteUser } from './users.service';
import { logEntry } from '../auditLogs/auditLog.service';

export const getUsersHandler = asyncHandler(async (_req: Request, res: Response) => {
  const users = await getUsers();
  res.json(users);
});

export const getUserByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  const user = await getUserById(id);
  res.json(user);
});

export const createUserHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, role, jobTitle, phoneNumber, departmentId } = req.body as {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: 'admin' | 'user';
    jobTitle?: string;
    phoneNumber?: string;
    departmentId?: number;
  };
  const user = await createUser({ email, password, firstName, lastName, role, jobTitle, phoneNumber, departmentId });
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'User Created', entityType: 'User', entityId: user.Id });
  res.status(201).json(user);
});

export const updateUserHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  const { email, firstName, lastName, role, isActive, jobTitle, phoneNumber, departmentId } = req.body as {
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'user';
    isActive?: boolean;
    jobTitle?: string;
    phoneNumber?: string;
    departmentId?: number;
  };
  const user = await updateUser(id, { email, firstName, lastName, role, isActive, jobTitle, phoneNumber, departmentId });
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'User Updated', entityType: 'User', entityId: id });
  res.json(user);
});

export const changeUserPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  const { newPassword } = req.body as { newPassword: string };
  await changeUserPassword(id, newPassword);
  logEntry({ userId: req.user?.id ? parseInt(req.user.id, 10) : null, action: 'Password Reset', entityType: 'User', entityId: id });
  res.status(204).send();
});

export const deleteUserHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);
  const actingUserId = req.user?.id ? parseInt(req.user.id, 10) : null;
  await deleteUser(id, actingUserId);
  logEntry({ userId: actingUserId, action: 'User Deleted', entityType: 'User', entityId: id });
  res.status(204).send();
});
