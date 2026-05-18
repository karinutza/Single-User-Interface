import { apiClient } from '../../lib/apiClient';
import type { User } from './types';

interface BackendUserRow {
    Id: number;
    Email: string;
    FirstName: string;
    LastName: string;
    UserRole: 'admin' | 'user';
    IsActive: boolean;
    LastLoginAt: string | null;
    CreatedAt: string;
}

function mapBackendUser(row: BackendUserRow): User {
    return {
        id: row.Id,
        firstName: row.FirstName,
        lastName: row.LastName,
        email: row.Email,
        role: row.UserRole,
        isActive: row.IsActive,
        lastLoginAt: row.LastLoginAt,
        createdAt: row.CreatedAt,
    };
}

export async function getUsers(): Promise<User[]> {
    const response = await apiClient<BackendUserRow[]>('/users');
    return response.map(mapBackendUser);
}

export async function getUserById(id: number | string): Promise<User> {
    const response = await apiClient<BackendUserRow>(`/users/${id}`);
    return mapBackendUser(response);
}

export async function createUser(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: 'admin' | 'user';
}): Promise<User> {
    const response = await apiClient<BackendUserRow>('/users', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return mapBackendUser(response);
}

export async function updateUser(
    id: number,
    data: {
        email?: string;
        firstName?: string;
        lastName?: string;
        role?: 'admin' | 'user';
        isActive?: boolean;
    }
): Promise<User> {
    const response = await apiClient<BackendUserRow>(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return mapBackendUser(response);
}

export async function deleteUser(id: number): Promise<void> {
    await apiClient<void>(`/users/${id}`, { method: 'DELETE' });
}