export interface User {
    id: string;
    username: string;
    email?: string;
    phone?: string;
    department?: string;
    description?: string;
    role: 'admin' | 'user';
}

export const MOCK_USERS: User[] = [
    { id: '1', username: 'admin', role: 'admin', phone: '555-0101', department: 'Engineering', description: 'System administrator' },
    { id: '2', username: 'jane.doe', role: 'user', phone: '555-0102', department: 'Marketing', description: 'Marketing specialist' },
    { id: '3', username: 'john.smith', role: 'user', phone: '555-0103', department: 'Sales', description: '' },
];
