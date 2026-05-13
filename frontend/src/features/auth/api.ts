import { apiClient } from '../../lib/apiClient';
import type { User } from '../users/types';

interface LoginResponse {
    user: {
        id: string;
        username: string;
        role: 'admin' | 'user';
    };
}

interface MeResponse {
    user: {
        id: string;
        username: string;
        role: 'admin' | 'user';
    };
}

export async function login(username: string, password: string): Promise<User> {
    const response = await apiClient<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
    });
    return {
        id: response.user.id,
        username: response.user.username,
        email: '',
        firstName: '',
        lastName: '',
        role: response.user.role,
    };
}

export async function getCurrentUser(): Promise<User | null> {
    try {
        const response = await apiClient<MeResponse>('/auth/me');
        return {
            id: response.user.id,
            username: response.user.username,
            email: '',
            firstName: '',
            lastName: '',
            role: response.user.role,
        };
    } catch {
        return null;
    }
}

export async function logout(): Promise<void> {
    await apiClient('/auth/logout', { method: 'POST' });
}
