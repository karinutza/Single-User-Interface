import { apiClient } from '../../lib/apiClient';
import type { FavoriteEntry } from './types';

function mapFavoriteEntry(e: Record<string, unknown>): FavoriteEntry {
    return {
        id: e.Id as number,
        name: e.Name as string,
        description: e.Description as string | undefined,
        logoUrl: e.LogoUrl as string | undefined,
        targetUrl: e.TargetUrl as string,
        entryType: (e.EntryType as string).toLowerCase() as FavoriteEntry['entryType'],
        departmentId: Number(e.DepartmentId),
        departmentName: e.DepartmentName as string,
        categoryId: e.CategoryId ? Number(e.CategoryId) : undefined,
        categoryName: e.CategoryName as string | undefined,
        isActive: Boolean(e.IsActive),
        createdAt: e.CreatedAt as string,
        updatedAt: e.UpdatedAt as string,
    };
}

export async function getMyFavorites(): Promise<FavoriteEntry[]> {
    const data = await apiClient<Record<string, unknown>[]>('/favorites');
    return data.map(mapFavoriteEntry);
}

export async function addFavorite(entryId: number): Promise<void> {
    await apiClient<unknown>('/favorites', {
        method: 'POST',
        body: JSON.stringify({ entryId }),
    });
}

export async function removeFavorite(entryId: number): Promise<void> {
    await apiClient<unknown>(`/favorites/${entryId}`, { method: 'DELETE' });
}
