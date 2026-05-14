// Mock test user for demonstrating department-based access and restrictions
// Used when no real authenticated user with department info is available

import type { User } from '../features/users/types';

export const MOCK_DEPT_TEST_USER: User = {
    id: 'test-it-user-001',
    firstName: 'Test',
    lastName: 'IT User',
    email: 'it.user@test.com',
    role: 'user',
    departmentId: 'dept-it',
    createdAt: new Date().toISOString(),
};

// Export a test admin user as well
export const MOCK_ADMIN_TEST_USER: User = {
    id: 'test-admin-001',
    firstName: 'Test',
    lastName: 'Admin User',
    email: 'admin@test.com',
    role: 'admin',
    departmentId: 'dept-it',
    createdAt: new Date().toISOString(),
};
