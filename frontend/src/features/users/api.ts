import { apiClient } from '../../lib/apiClient';
import type { User } from './types';

function mapUser(u: Record<string, unknown>): User {
    return {
        id: String(u.Id),
        firstName: u.FirstName as string,
        lastName: u.LastName as string,
        email: u.Email as string,
        role: u.UserRole as 'admin' | 'user',
        jobTitle: u.JobTitle as string | null,
        phoneNumber: u.PhoneNumber as string | null,
        departmentId: u.DepartmentId as number | null,
        isActive: u.IsActive as boolean,
        lastLoginAt: u.LastLoginAt as string | null,
        createdAt: u.CreatedAt as string,
        updatedAt: u.UpdatedAt as string,
    };
}

export async function getUsers(): Promise<User[]> {
    const raw = await apiClient<Record<string, unknown>[]>('/users');
    return raw.map(mapUser);
}

export async function getUser(id: string): Promise<User> {
    const raw = await apiClient<Record<string, unknown>>(`/users/${id}`);
    return mapUser(raw);
}

export type UserPayload = {
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'user';
    isActive?: boolean;
    jobTitle?: string | null;
    phoneNumber?: string | null;
    departmentId?: number | null;
    password?: string;
};

export async function createUser(data: UserPayload): Promise<User> {
    const raw = await apiClient<Record<string, unknown>>('/users', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return mapUser(raw);
}

export async function updateUser(id: string, data: UserPayload): Promise<User> {
    const raw = await apiClient<Record<string, unknown>>(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return mapUser(raw);
}

export async function changeUserPassword(id: string, newPassword: string): Promise<void> {
    await apiClient<void>(`/users/${id}/password`, {
        method: 'PUT',
        body: JSON.stringify({ newPassword }),
    });
}

export async function deleteUser(id: string): Promise<void> {
    await apiClient<void>(`/users/${id}`, { method: 'DELETE' });
}
