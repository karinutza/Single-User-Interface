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

