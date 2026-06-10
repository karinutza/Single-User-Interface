import { apiClient } from '../../lib/apiClient';
import type { Department } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

type DepartmentPayload = {
    name: string;
    description?: string;
    parentDepartmentId?: number | null;
    isActive?: boolean;
    imageUrl?: string | null;
};

// Backend returns PascalCase — map to camelCase
function mapDepartment(d: Record<string, unknown>): Department {
    return {
        id: Number(d.Id),
        name: d.Name as string,
        description: d.Description as string | undefined,
        parentId: d.ParentDepartmentId ? Number(d.ParentDepartmentId) : null,
        isActive: Boolean(d.IsActive),
        imageUrl: (d.ImageUrl as string) || null,
        hasImage: Boolean(d.HasImage),
        createdAt: d.CreatedAt as string,
        updatedAt: d.UpdatedAt as string,
    };
}

export async function getDepartments(): Promise<Department[]> {
    const raw = await apiClient<Record<string, unknown>[]>('/departments');
    return raw.map(mapDepartment);
}

export async function getDepartment(id: number): Promise<Department> {
    const raw = await apiClient<Record<string, unknown>>(`/departments/${id}`);
    return mapDepartment(raw);
}

export async function createDepartment(data: DepartmentPayload): Promise<Department> {
    const raw = await apiClient<Record<string, unknown>>('/departments', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return mapDepartment(raw);
}

export async function updateDepartment(id: number, data: Partial<DepartmentPayload>): Promise<Department> {
    const raw = await apiClient<Record<string, unknown>>(`/departments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return mapDepartment(raw);
}

export async function deleteDepartment(id: number): Promise<void> {
    await apiClient<void>(`/departments/${id}`, { method: 'DELETE' });
}

export async function uploadDepartmentLogo(id: number, file: File): Promise<Department> {
    const form = new FormData();
    form.append('logo', file);
    const raw = await apiClient<Record<string, unknown>>(`/departments/${id}/logo`, {
        method: 'POST',
        body: form,
    });
    return mapDepartment(raw);
}

export async function deleteDepartmentLogo(id: number): Promise<Department> {
    const raw = await apiClient<Record<string, unknown>>(`/departments/${id}/logo`, {
        method: 'DELETE',
    });
    return mapDepartment(raw);
}

// Single source of the image precedence rule: an uploaded logo wins over an external URL.
export function departmentImageSrc(dept: Department): string | undefined {
    if (dept.hasImage) return `${API_BASE_URL}/api/departments/${dept.id}/logo`;
    return dept.imageUrl ?? undefined;
}
