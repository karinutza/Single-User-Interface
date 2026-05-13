import bcrypt from 'bcryptjs';
import { ApiError } from '../../utils/ApiError';
import { findAll, findById, findByEmail, create, update, deactivate } from './users.repository';

export async function getUsers() {
  return findAll();
}

export async function getUserById(id: number) {
  const user = await findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

export async function createUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'admin' | 'user';
}) {
  const existing = await findByEmail(data.email);
  if (existing) throw new ApiError(409, 'Email already in use');

  const passwordHash = await bcrypt.hash(data.password, 10);
  return create({
    email: data.email,
    passwordHash,
    firstName: data.firstName,
    lastName: data.lastName,
    role: data.role ?? 'user',
  });
}

export async function updateUser(
  id: number,
  fields: {
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'user';
    isActive?: boolean;
  }
) {
  const user = await findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  await update(id, fields);
  return findById(id);
}

export async function deactivateUser(id: number) {
  const user = await findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  await deactivate(id);
}
