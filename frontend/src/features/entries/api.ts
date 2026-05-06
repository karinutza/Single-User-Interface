import type { Entry } from './types';

export async function getEntries(_departmentId?: string): Promise<Entry[]> {
    // TODO: GET /api/entries
    return [];
}

export async function createEntry(_data: Omit<Entry, 'id'>): Promise<Entry> {
    // TODO: POST /api/entries
    throw new Error('Not implemented');
}

export async function updateEntry(_id: string, _data: Partial<Entry>): Promise<Entry> {
    // TODO: PUT /api/entries/:id
    throw new Error('Not implemented');
}

export async function deleteEntry(_id: string): Promise<void> {
    // TODO: DELETE /api/entries/:id
}
