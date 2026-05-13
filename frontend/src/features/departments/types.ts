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
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
        entries: [
            { id: 'a1', name: 'User Management', link: '#' },
            { id: 'a2', name: 'Access Configuration', link: '#' },
            { id: 'a3', name: 'System Settings', link: '#' },
        ],
    },
    {
        id: 2,
        name: 'IT',
        icon: '💻',
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&h=300&fit=crop',
        entries: [
            { id: 'it1', name: 'Help Desk', link: '#' },
            { id: 'it2', name: 'Asset Tracker', link: '#' },
            { id: 'it3', name: 'Network Monitor', link: '#' },
        ],
    },
    {
        id: 3,
        name: 'HR',
        icon: '👥',
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
        entries: [
            { id: 'hr1', name: 'Employee Portal', link: '#' },
            { id: 'hr2', name: 'Training Material', link: '#' },
            { id: 'hr3', name: 'Onboarding', link: '#' },
        ],
    },

    {
        id: 4,
        name: 'HSE',
        icon: '🦺',
        image: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=500&h=300&fit=crop',
        entries: [
            { id: 'hse1', name: 'Safety Reports', link: '#' },
            { id: 'hse2', name: 'Ergonomics Applications', link: '#' },
            { id: 'hse3', name: 'Training Material', link: '#' },
        ],
    },
    {
        id: 5,
        name: 'Materials',
        icon: '📦',
        image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=500&h=300&fit=crop',
        entries: [
            { id: 'm1', name: 'Daily Shipping Schedule', link: '#' },
            { id: 'm2', name: 'Monthly Sales Tracking', link: '#' },
            { id: 'm3', name: 'Part Analysis', link: '#' },
        ],
    },

    {
        id: 6,
        name: 'Production',
        icon: '🏭',
        image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500&h=300&fit=crop',
        entries: [
            { id: 'p1', name: 'Production Schedules', link: '#' },
            { id: 'p2', name: 'Efficiency Applications', link: '#' },
            { id: 'p3', name: 'Scrap Analysis', link: '#' },
            { id: 'p4', name: 'Online Forms', link: '#' },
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

