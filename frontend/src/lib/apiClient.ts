import { getCookie, setCookie, deleteCookie } from './utils';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

// Deduplicates concurrent refresh attempts so only one request is made
let refreshPromise: Promise<string | null> | null = null;

async function attemptTokenRefresh(): Promise<string | null> {
    const refreshToken = getCookie('refreshToken');
    if (!refreshToken) return null;
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) return null;
        const data = await response.json() as { accessToken: string };
        setCookie('accessToken', data.accessToken, 1);
        return data.accessToken;
    } catch {
        return null;
    }
}

export async function apiClient<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getCookie('accessToken');
    // For FormData (file uploads) let the browser set Content-Type with the multipart boundary.
    const isFormData = options.body instanceof FormData;
    const headers: Record<string, string> = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(options.headers as Record<string, string>),
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/api${path}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        if (!refreshPromise) {
            refreshPromise = attemptTokenRefresh().finally(() => { refreshPromise = null; });
        }
        const newToken = await refreshPromise;
        if (!newToken) {
            deleteCookie('accessToken');
            deleteCookie('refreshToken');
            window.dispatchEvent(new Event('auth:sessionExpired'));
            throw new Error('Session expired');
        }
        const retryResponse = await fetch(`${API_BASE_URL}/api${path}`, {
            ...options,
            headers: { ...headers, Authorization: `Bearer ${newToken}` },
        });
        if (!retryResponse.ok) {
            throw new Error(`API error: ${retryResponse.status} ${retryResponse.statusText}`);
        }
        if (retryResponse.status === 204 || retryResponse.headers.get('content-length') === '0') {
            return undefined as T;
        }
        return retryResponse.json() as Promise<T>;
    }

    if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    if (response.status === 204 || response.headers.get('content-length') === '0') {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}
