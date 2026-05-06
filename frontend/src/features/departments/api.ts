import type { Department, SubDepartment } from './types';

export async function getDepartments(): Promise<Department[]> {
    // TODO: GET /api/departments
    return [];
}

export async function createDepartment(_data: Omit<Department, 'id'>): Promise<Department> {
    // TODO: POST /api/departments
    throw new Error('Not implemented');
}

export async function updateDepartment(_id: string, _data: Partial<Department>): Promise<Department> {
    // TODO: PUT /api/departments/:id
    throw new Error('Not implemented');
}

export async function deleteDepartment(_id: string): Promise<void> {
    // TODO: DELETE /api/departments/:id
}

export async function getSubDepartments(_departmentId: string): Promise<SubDepartment[]> {
    // TODO: GET /api/departments/:id/sub
    return [];
}
