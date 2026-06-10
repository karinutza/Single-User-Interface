/**
 * Department Management System Types
 *
 * This file defines all TypeScript interfaces and types used throughout
 * the department management application, matching the database schema.
 */

/* ── Base Entry Type ─────────────────────────────────────────── */

export type EntryType =
    | "app"
    | "link"
    | "request"
    | "reporting"
    | "production";

export interface Entry {
    id: number | string;
    name: string;
    type: EntryType;
    logo?: string; // Emoji or icon
    description?: string;
    link?: string; // URL to external app/link
    departmentId?: number;
    categoryId?: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

/* ── Category Type ───────────────────────────────────────────── */

export interface Category {
    id: number;
    name: string;
    icon?: string; // Emoji icon
    description?: string;
    departmentId: number;
    entries: Entry[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

/* ── Subdepartment Type ──────────────────────────────────────── */

export interface Subdepartment {
    id: number;
    name: string;
    icon?: string; // Emoji icon
    description?: string;
    parentDepartmentId: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

/* ── Department Type ─────────────────────────────────────────── */

export interface Department {
    id: number;
    name: string;
    description?: string;
    parentId?: number | null;
    isActive: boolean;
    imageUrl?: string | null;
    hasImage?: boolean;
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
