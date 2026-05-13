// A Department and a SubDepartment are the same entity in the DB.
// If parentId is set, it is a sub-department.
export interface Department {
    id: number;
    name: string;
    description?: string;
    parentId?: number | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    // Populated client-side by nestDepartments()
    children?: Department[];
}

export interface DepartmentWithEntries extends Department {
    icon?: string;
    entries: { id: number; name: string }[];

}

export const MOCK_DEPARTMENTS: DepartmentWithEntries[] = [
    {
        id: 1,
        name: 'Admin',
        icon: '⚙️',
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        entries: [
            { id: 101, name: 'User Management' },
            { id: 102, name: 'Access Configuration' },
            { id: 103, name: 'System Settings' },
        ],
    },
    {
        id: 2,
        name: 'IT',
        icon: '💻',
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        entries: [
            { id: 201, name: 'Help Desk' },
            { id: 202, name: 'Asset Tracker' },
            { id: 203, name: 'Network Monitor' },
        ],
    },
    {
        id: 3,
        name: 'HR',
        icon: '👥',
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        entries: [
            { id: 301, name: 'Employee Portal' },
            { id: 302, name: 'Training Material' },
            { id: 303, name: 'Onboarding' },
        ],
    },
    {
        id: 4,
        name: 'HSE',
        icon: '🦺',
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        entries: [
            { id: 401, name: 'Safety Reports' },
            { id: 402, name: 'Ergonomics Applications' },
            { id: 403, name: 'Training Material' },
        ],
    },
    {
        id: 5,
        name: 'Materials',
        icon: '📦',
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        entries: [
            { id: 501, name: 'Daily Shipping Schedule' },
            { id: 502, name: 'Monthly Sales Tracking' },
            { id: 503, name: 'Part Analysis' },
        ],
    },
    {
        id: 6,
        name: 'Production',
        icon: '🏭',
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        entries: [
            { id: 601, name: 'Production Schedules' },
            { id: 602, name: 'Efficiency Applications' },
            { id: 603, name: 'Scrap Analysis' },
            { id: 604, name: 'Online Forms' },
        ],
    },
];

// Utility: takes a flat list from the API and returns only root departments
// with their children nested under them.
export function nestDepartments(flat: Department[]): Department[] {
    const map = new Map<number, Department>();
    flat.forEach(d => map.set(d.id, { ...d, children: [] }));
    const roots: Department[] = [];
    map.forEach(d => {
        if (d.parentId != null) {
            map.get(d.parentId)?.children?.push(d);
        } else {
            roots.push(d);
        }
    });
    return roots;
}

