import type { Entry } from '../entries/types';

export interface Department {
    id: string;
    name: string;
    subDepartments?: SubDepartment[];
}

export interface SubDepartment {
    id: string;
    name: string;
    departmentId: string;
}

export interface DepartmentWithEntries {
    id: string;
    name: string;
    icon?: string;
    image?: string;
    subDepartments?: SubDepartment[];
    entries: Pick<Entry, 'id' | 'name' | 'link'>[];
}

export const MOCK_DEPARTMENTS: DepartmentWithEntries[] = [
    {
        id: 'admin',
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
        id: 'it',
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
        id: 'hr',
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
        id: 'finance',
        name: 'Finance',
        icon: '💰',
        image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=300&fit=crop',
        entries: [
            { id: 'f1', name: 'Monthly Sales Forecast', link: '#' },
            { id: 'f2', name: 'Open Sales Orders', link: '#' },
            { id: 'f3', name: 'Daily Revenue', link: '#' },
        ],
    },
    {
        id: 'ci',
        name: 'CI',
        icon: '📈',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=300&fit=crop',
        entries: [
            { id: 'ci1', name: 'Productivity Roadmap', link: '#' },
            { id: 'ci2', name: 'Department Dashboard', link: '#' },
        ],
    },
    {
        id: 'hse',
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
        id: 'materials',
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
        id: 'production',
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