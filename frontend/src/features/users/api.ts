import type { User } from './types';

export async function getUsers(): Promise<User[]> {
    // TODO: GET /api/users
    return [];
}

export async function createUser(_data: Omit<User, 'id'>): Promise<User> {
    // TODO: POST /api/users
    throw new Error('Not implemented');
}

export async function updateUser(_id: string, _data: Partial<User>): Promise<User> {
    // TODO: PATCH /api/users/:id
    throw new Error('Not implemented');
}

export async function deleteUser(_id: string): Promise<void> {
    // TODO: DELETE /api/users/:id
}

export async function resetUserPassword(_id: string, _newPassword: string): Promise<void> {
    // TODO: POST /api/users/:id/reset-password
}
