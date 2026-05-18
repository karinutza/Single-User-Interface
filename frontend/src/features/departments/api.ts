import { apiClient } from '../../lib/apiClient';
import type { Department } from './types';

interface BackendDepartmentRow {
    Id: number;
    Name: string;
    Description: string | null;
    ParentDepartmentId: number | null;
    IsActive: boolean;
    CreatedAt: string;
    UpdatedAt: string;
}

function mapBackendDepartment(row: BackendDepartmentRow): Department {
    return {
        id: row.Id,
        name: row.Name,
        description: row.Description ?? undefined,
        parentDepartmentId: row.ParentDepartmentId ?? undefined,
        isActive: row.IsActive,
        createdAt: row.CreatedAt,
        updatedAt: row.UpdatedAt,
    };
}

type DepartmentPayload = {
    name: string;
    description?: string;
    parentDepartmentId?: number | null;
    isActive?: boolean;
};

export async function getDepartments(): Promise<Department[]> {
    const response = await apiClient<BackendDepartmentRow[]>('/departments');
    return response.map(mapBackendDepartment);
}

export async function getDepartment(id: number | string): Promise<Department> {
    const response = await apiClient<BackendDepartmentRow>(`/departments/${id}`);
    return mapBackendDepartment(response);
}

export async function createDepartment(data: DepartmentPayload): Promise<Department> {
    const response = await apiClient<BackendDepartmentRow>('/departments', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return mapBackendDepartment(response);
}

export async function updateDepartment(id: number | string, data: Partial<DepartmentPayload>): Promise<Department> {
    const response = await apiClient<BackendDepartmentRow>(`/departments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return mapBackendDepartment(response);
}

export async function deleteDepartment(id: number | string): Promise<void> {
    await apiClient<void>(`/departments/${id}`, { method: 'DELETE' });
}
