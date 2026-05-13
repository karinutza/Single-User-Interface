export interface User {
    id: string;
    username: string;
    email?: string;
    role: 'admin' | 'user';
    tools?: string[];
}

export const MOCK_USERS: User[] = [
    { id: '1', username: 'admin', role: 'admin' },
    { id: '2', username: 'jane.doe', role: 'user' },
    { id: '3', username: 'john.smith', role: 'user' },
];
