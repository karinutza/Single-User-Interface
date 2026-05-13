import { apiClient } from '../../lib/apiClient';
import type { App } from './types';

type AppPayload = {
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
    type: string;
    departmentId: number;
    categoryId?: number | null;
    isActive?: boolean;
};

export async function getApps(departmentId?: number): Promise<App[]> {
    const query = departmentId != null ? `?departmentId=${departmentId}` : '';
    return apiClient<App[]>(`/apps${query}`);
}

export async function getApp(id: number): Promise<App> {
    return apiClient<App>(`/apps/${id}`);
}

export async function createApp(data: AppPayload): Promise<App> {
    return apiClient<App>('/apps', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateApp(id: number, data: Partial<AppPayload>): Promise<App> {
    return apiClient<App>(`/apps/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function deleteApp(id: number): Promise<void> {
    await apiClient<void>(`/apps/${id}`, { method: 'DELETE' });
}
