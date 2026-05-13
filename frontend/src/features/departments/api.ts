import { apiClient } from '../../lib/apiClient';
import type { Department } from './types';

type DepartmentPayload = {
    name: string;
    description?: string;
    parentId?: number | null;
    isActive?: boolean;
};

export async function getDepartments(): Promise<Department[]> {
    return apiClient<Department[]>('/departments');
}

export async function getDepartment(id: number): Promise<Department> {
    return apiClient<Department>(`/departments/${id}`);
}

export async function createDepartment(data: DepartmentPayload): Promise<Department> {
    return apiClient<Department>('/departments', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

export async function updateDepartment(id: number, data: Partial<DepartmentPayload>): Promise<Department> {
    return apiClient<Department>(`/departments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

export async function deleteDepartment(id: number): Promise<void> {
    await apiClient<void>(`/departments/${id}`, { method: 'DELETE' });
}
