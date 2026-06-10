export interface Entry {
    id: string | number;
    name: string;
    description?: string;
    logoUrl?: string;
    hasLogo?: boolean;
    targetUrl: string;
    departmentId: string | number;
    categoryId?: string | number;
    departmentName?: string;
    categoryName?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
