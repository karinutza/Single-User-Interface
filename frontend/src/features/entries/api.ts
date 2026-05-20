import type { Entry } from './types';
import { mockDepartmentEntries } from '../../data/mockDepartmentEntries';

// TODO: Replace with real backend API calls when /api/entries endpoint is available
// For now, use mock data since backend doesn't have entries endpoint yet

export async function getEntriesByDepartment(departmentId: string | number): Promise<Entry[]> {
    const key = String(departmentId).toLowerCase().replace(/^dept-/, '');
    return mockDepartmentEntries.filter((entry) =>
        entry.departmentId === String(departmentId) ||
        entry.departmentId === `dept-${key}`
    ) as Entry[];
}

export async function getEntriesByCategory(categoryId: string | number): Promise<Entry[]> {
    return mockDepartmentEntries.filter((entry) =>
        entry.categoryId === categoryId
    ) as Entry[];
}

export async function getEntry(id: string | number): Promise<Entry> {
    const entry = mockDepartmentEntries.find((e) => e.id === id);
    if (!entry) throw new Error(`Entry ${id} not found`);
    return entry as Entry;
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
