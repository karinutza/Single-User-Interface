import { apiClient } from '../../lib/apiClient';
import type { Entry } from './types';

function mapEntry(e: Record<string, unknown>): Entry {
    return {
        id: e.Id as number,
        name: e.Name as string,
        description: e.Description as string | undefined,
        logoUrl: e.LogoUrl as string | undefined,
        targetUrl: e.TargetUrl as string,
        entryType: (e.EntryType as string).toLowerCase() as 'app' | 'link' | 'request' | 'reporting' | 'web' | 'internal',
        departmentId: Number(e.DepartmentId),
        categoryId: e.CategoryId ? Number(e.CategoryId) : undefined,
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

export async function createEntry(_data: Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>): Promise<Entry> {
    throw new Error('Entry creation not yet implemented');
}

export async function updateEntry(_id: string | number, _data: Partial<Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Entry> {
    throw new Error('Entry update not yet implemented');
}

export async function deleteEntry(_id: string | number): Promise<void> {
    throw new Error('Entry deletion not yet implemented');
}
