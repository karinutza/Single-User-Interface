import type { SubDepartment } from './types';
import { mockSubdepartments } from '../../data/mockSubdepartments';

// TODO: When backend has proper subdepartments endpoint, use that instead of mock data
// For now, use mock data since backend doesn't have subdepartments endpoint yet

export async function getSubdepartments(): Promise<SubDepartment[]> {
    return mockSubdepartments;
}

export async function getSubdepartmentById(id: string | number): Promise<SubDepartment> {
    const subdept = mockSubdepartments.find(
        (s) => s.id === id || String(s.id) === String(id)
    );
    if (!subdept) {
        throw new Error(`Subdepartment ${id} not found`);
    }
    return subdept;
}

export async function createSubdepartment(_data: {
    name: string;
    description?: string;
    parentDepartmentId: number;
    imageUrl?: string;
}): Promise<SubDepartment> {
    throw new Error('Subdepartment creation not yet implemented');
}

export async function updateSubdepartment(
    _id: string | number,
    _data: Partial<Omit<SubDepartment, 'id' | 'createdAt'>>
): Promise<SubDepartment> {
    throw new Error('Subdepartment update not yet implemented');
}

export async function deleteSubdepartment(_id: string | number): Promise<void> {
    throw new Error('Subdepartment deletion not yet implemented');
}
