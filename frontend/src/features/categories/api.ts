import type { Category } from './types';

export async function getCategories(_departmentId?: string): Promise<Category[]> {
    // TODO: GET /api/categories
    return [];
}

export async function createCategory(_data: Omit<Category, 'id'>): Promise<Category> {
    // TODO: POST /api/categories
    throw new Error('Not implemented');
}

export async function updateCategory(_id: string, _data: Partial<Category>): Promise<Category> {
    // TODO: PUT /api/categories/:id
    throw new Error('Not implemented');
}

export async function deleteCategory(_id: string): Promise<void> {
    // TODO: DELETE /api/categories/:id
}
