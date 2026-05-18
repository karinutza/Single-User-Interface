import type { App } from './types';
import { mockGeneralApps } from '../../data/mockGeneralApps';

// TODO: When backend /api/apps endpoint is implemented, replace mock data calls with apiClient calls

type AppPayload = {
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
    type: string;
    departmentId?: number;
    categoryId?: number | null;
    isActive?: boolean;
};

export async function getApps(_departmentId?: number): Promise<App[]> {
    // For now, use mock data
    // When backend endpoint is ready:
    // const query = departmentId != null ? `?departmentId=${departmentId}` : '';
    // return apiClient<App[]>(`/apps${query}`);

    return mockGeneralApps.map((app, index) => ({
        id: index + 1,
        name: app.name,
        description: app.description,
        logoUrl: app.logoUrl,
        targetUrl: app.targetUrl,
        type: 'app',
        departmentId: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    }));
}

export async function getApp(id: string | number): Promise<App> {
    // For now, use mock data
    // When backend is ready:
    // return apiClient<App>(`/apps/${id}`);

    const index = Number(id);
    if (index < 1 || index > mockGeneralApps.length) {
        throw new Error(`App ${id} not found`);
    }

    const app = mockGeneralApps[index - 1];
    return {
        id: index,
        name: app.name,
        description: app.description,
        logoUrl: app.logoUrl,
        targetUrl: app.targetUrl,
        type: 'app',
        departmentId: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
}

export async function createApp(_data: AppPayload): Promise<App> {
    // When backend endpoint is ready:
    // return apiClient<App>('/apps', {
    //     method: 'POST',
    //     body: JSON.stringify(data),
    // });

    throw new Error('App creation not yet implemented');
}

export async function updateApp(_id: number, _data: Partial<AppPayload>): Promise<App> {
    // When backend is ready:
    // return apiClient<App>(`/apps/${id}`, {
    //     method: 'PUT',
    //     body: JSON.stringify(data),
    // });

    throw new Error('App update not yet implemented');
}

export async function deleteApp(_id: number): Promise<void> {
    // When backend is ready:
    // await apiClient<void>(`/apps/${id}`, { method: 'DELETE' });

    throw new Error('App deletion not yet implemented');
}
