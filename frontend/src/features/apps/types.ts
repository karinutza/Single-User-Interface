export interface App {
    id: number;
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
    type: string;
    departmentId: number;
    categoryId?: number | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
