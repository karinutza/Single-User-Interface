import type { User } from "../users/types";

// Auth hooks
export function useAuth() {
    // TODO: Replace with actual auth context when implemented
    // For now returning a mock admin user for testing
    const mockUser: User = {
        id: '1',
        username: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
    };

    return {
        user: mockUser,
        isAuthenticated: true
    };
}
