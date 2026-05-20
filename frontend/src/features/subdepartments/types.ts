export interface SubDepartment {
    id: string | number;
    name: string;
    description?: string;
    parentDepartmentId?: number | string;
    imageUrl?: string;
    isActive: boolean;
    createdAt: string;
    tools?: SubDepartmentTool[];
}

export interface SubDepartmentTool {
    id: string;
    name: string;
    description?: string;
    logoUrl?: string;
    targetUrl: string;
}
