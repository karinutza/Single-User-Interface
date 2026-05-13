import { apiClient } from '../../lib/apiClient';
import type { Category } from './types';

type CategoryPayload = {
    name: string;
    description?: string;
    isActive?: boolean;
};

export async function getCategories(): Promise<Category[]> {
    return apiClient<Category[]>('/categories');
}

export async function getCategory(id: number): Promise<Category> {
    return apiClient<Category>(`/categories/${id}`);
}

export async function createCategory(data: CategoryPayload): Promise<Category> {
    return apiClient<Category>('/categories', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateCategory(id: number, data: Partial<CategoryPayload>): Promise<Category> {
    return apiClient<Category>(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function deleteCategory(id: number): Promise<void> {
    await apiClient<void>(`/categories/${id}`, { method: 'DELETE' });
}
