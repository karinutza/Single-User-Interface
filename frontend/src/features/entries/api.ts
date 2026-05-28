import { apiClient } from '../../lib/apiClient';
import type { Entry } from './types';

function mapEntry(e: Record<string, unknown>): Entry {
    return {
        id: e.Id as number,
        name: e.Name as string,
        description: e.Description as string | undefined,
        logoUrl: e.LogoUrl as string | undefined,
        targetUrl: e.TargetUrl as string,
        departmentId: Number(e.DepartmentId),
        categoryId: e.CategoryId ? Number(e.CategoryId) : undefined,
        departmentName: e.DepartmentName as string | undefined,
        categoryName: e.CategoryName as string | undefined,
        isActive: Boolean(e.IsActive),
        createdAt: e.CreatedAt as string,
        updatedAt: e.UpdatedAt as string,
    };
}

export async function getAllEntries(): Promise<Entry[]> {
    const entries = await apiClient<Record<string, unknown>[]>('/entries');
    return entries.map(mapEntry);
}

export async function getEntriesByDepartment(departmentId: string | number): Promise<Entry[]> {
    const allEntries = await getAllEntries();
    return allEntries.filter((entry) => entry.departmentId === Number(departmentId));
}

export async function getEntriesByCategory(categoryId: string | number): Promise<Entry[]> {
    const allEntries = await getAllEntries();
    return allEntries.filter((entry) => entry.categoryId === Number(categoryId));
}

export async function getEntry(id: string | number): Promise<Entry> {
    const entry = await apiClient<Record<string, unknown>>(`/entries/${id}`);
    return mapEntry(entry);
}

type EntryPayload = {
    name: string;
    targetUrl: string;
    departmentId: number;
    description?: string;
    logoUrl?: string;
    categoryId?: number | null;
    isActive?: boolean;
};

export async function createEntry(data: EntryPayload): Promise<Entry> {
    const raw = await apiClient<Record<string, unknown>>('/entries', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return mapEntry(raw);
}

export async function updateEntry(id: string | number, data: Partial<EntryPayload>): Promise<Entry> {
    const raw = await apiClient<Record<string, unknown>>(`/entries/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return mapEntry(raw);
}

export async function deleteEntry(id: string | number): Promise<void> {
    await apiClient<void>(`/entries/${id}`, { method: 'DELETE' });
}
