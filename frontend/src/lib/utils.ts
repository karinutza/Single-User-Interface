import type { User } from '../features/users/types';

export function isAdmin(user: User | null | undefined): boolean {
    return user?.role === 'admin';
}


// export function cn(...classes: (string | undefined | false | null)[]): string {
//     return classes.filter(Boolean).join(' ');
// }
