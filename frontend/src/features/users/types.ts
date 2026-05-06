export interface User {
    id: string;
    username: string;
    role: 'admin' | 'user';
}

export const MOCK_USERS: User[] = [
    { id: '1', username: 'admin', role: 'admin' },
    { id: '2', username: 'jane.doe', role: 'user' },
    { id: '3', username: 'john.smith', role: 'user' },
];
