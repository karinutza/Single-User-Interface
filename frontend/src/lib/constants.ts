export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const ROUTES = {
    LOGIN: '/login',
    DASHBOARD: '/',
    DEPARTMENT: (id: string) => `/department/${id}`,
    SUB_DEPARTMENT: (id: string, subId: string) => `/department/${id}/sub/${subId}`,
    ADMIN: '/admin',
} as const;
