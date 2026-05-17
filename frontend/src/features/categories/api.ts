import { apiClient } from '../../lib/apiClient';
import type { Category } from './types';

type CategoryPayload = {
    name: string;
    description?: string;
    isActive?: boolean;
};

// Backend returns PascalCase — map to camelCase
function mapCategory(c: Record<string, unknown>): Category {
    return {
        id: c.Id as number,
        name: c.Name as string,
        description: c.Description as string | undefined,
        isActive: c.IsActive as boolean,
        createdAt: c.CreatedAt as string,
    };
}

export async function getCategories(): Promise<Category[]> {
    const raw = await apiClient<Record<string, unknown>[]>('/categories');
    return raw.map(mapCategory);
}

export async function getCategory(id: number): Promise<Category> {
    const raw = await apiClient<Record<string, unknown>>(`/categories/${id}`);
    return mapCategory(raw);
}

export async function createCategory(data: CategoryPayload): Promise<Category> {
    const raw = await apiClient<Record<string, unknown>>('/categories', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return mapCategory(raw);
}

export async function updateCategory(id: number, data: Partial<CategoryPayload>): Promise<Category> {
    const raw = await apiClient<Record<string, unknown>>(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return mapCategory(raw);
}

export async function deleteCategory(id: number): Promise<void> {
    await apiClient<void>(`/categories/${id}`, { method: 'DELETE' });
}
