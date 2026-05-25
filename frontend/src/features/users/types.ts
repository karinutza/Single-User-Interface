export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'admin' | 'user';
    jobTitle?: string | null;
    phoneNumber?: string | null;
    departmentId?: number | null;
    isActive?: boolean;
    lastLoginAt?: string | null;
    createdAt?: string;
    updatedAt?: string;
}
