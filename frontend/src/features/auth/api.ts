import { apiClient } from '../../lib/apiClient';
import { setCookie, deleteCookie } from '../../lib/utils';
import type { User } from '../users/types';

interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    userId: number;
}

function decodeJwtPayload(token: string): { id: number; role: 'admin' | 'user' } {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload)) as { id: number; role: 'admin' | 'user' };
}

export async function login(email: string, password: string): Promise<User> {
    const response = await apiClient<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    setCookie('accessToken', response.accessToken, 1);
    setCookie('refreshToken', response.refreshToken, 7);
    const payload = decodeJwtPayload(response.accessToken);
    return {
        id: String(payload.id),
        email,
        firstName: '',
        lastName: '',
        role: payload.role,
    };
}

export async function logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
        await apiClient('/auth/logout', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        });
    } finally {
        deleteCookie('accessToken');
        deleteCookie('refreshToken');
    }
}
