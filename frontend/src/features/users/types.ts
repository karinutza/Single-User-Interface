export interface User {
    id: number | string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'admin' | 'user';
    isActive?: boolean;
    lastLoginAt?: string | null;
    createdAt?: string;
    departmentId?: number | string;
}

export const MOCK_USERS: User[] = [
    { id: '1', firstName: 'Admin', lastName: 'User', email: 'admin@example.com', role: 'admin' },
    { id: '2', firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@example.com', role: 'user' },
    { id: '3', firstName: 'John', lastName: 'Smith', email: 'john.smith@example.com', role: 'user' },
];
