// Mock data for subdepartments
// Extends the database Departments table structure with frontend-only image field

export interface SubDepartment {
    id: string;
    name: string;
    description?: string;
    parentDepartmentId?: string;
    imageUrl?: string; // Frontend only - will be added to DB later
    isActive: boolean;
    createdAt?: string;
}

export const mockSubdepartments: SubDepartment[] = [
    {
        id: 'subdept-1',
        name: 'Manufacturing',
        description: 'Production and assembly operations',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/1f2937/f9fafb?text=MFG',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-2',
        name: 'Quality Assurance',
        description: 'Quality control and testing processes',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/065f46/d1fae5?text=QA',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-3',
        name: 'Logistics',
        description: 'Supply chain and warehousing',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/7c3aed/ede9fe?text=LOG',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-4',
        name: 'Engineering',
        description: 'Design and product development',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/0369a1/e0f2fe?text=ENG',
        isActive: true,
        createdAt: '2026-01-15',
    },
    {
        id: 'subdept-5',
        name: 'IT Support',
        description: 'Technical infrastructure and support',
        parentDepartmentId: 'main',
        imageUrl: 'https://placehold.co/200x120/92400e/fef3c7?text=IT',
        isActive: true,
        createdAt: '2026-01-15',
    },
];
