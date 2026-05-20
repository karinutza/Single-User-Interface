export type EntryType = 'app' | 'link' | 'request' | 'reporting' | 'web' | 'internal';

export interface Entry {
    id: string | number;
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
    entryType: EntryType;
    departmentId: string | number;
    categoryId?: string | number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
