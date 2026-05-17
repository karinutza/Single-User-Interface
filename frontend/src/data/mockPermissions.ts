// Mock permissions/access control for department tools
// Maps each department to the list of departments whose tools it can access freely
// General tools are always accessible to everyone

import type { DepartmentEntry } from './mockDepartmentEntries';

// Department IDs that can access other departments' tools
export const DEPARTMENT_ACCESS: Record<string, string[]> = {
    // IT can access: IT + Production tools
    'dept-it': ['dept-it', 'dept-production'],

    // Engineering can access: Engineering + Quality tools
    'dept-engineering': ['dept-engineering', 'dept-quality'],

    // Quality can access: Quality tools only
    'dept-quality': ['dept-quality'],

    // Materials can access: Materials tools only
    'dept-materials': ['dept-materials'],

    // Finance can access: Finance tools only
    'dept-finance': ['dept-finance'],

    // HR can access: HR tools only
    'dept-hr': ['dept-hr'],

    // CI can access: CI tools only
    'dept-ci': ['dept-ci'],

    // Production can access: Production + IT tools (for monitoring)
    'dept-production': ['dept-production', 'dept-it'],
};

/**
 * Check if a user from one department can access tools from another department
 * General tools (entry.departmentId === 'main') are always accessible
 */
export function hasAccessToEntry(
    userDepartmentId: string | undefined,
    entryDepartmentId: string | undefined
): boolean {
    // General tools are always accessible
    if (entryDepartmentId === 'main') return true;

    // No user department = no access to department-specific tools
    if (!userDepartmentId) return false;

    // Check if user's department can access the entry's department
    const allowedDepts = DEPARTMENT_ACCESS[userDepartmentId] || [];
    return allowedDepts.includes(entryDepartmentId || 'main');
}

/**
 * Filter entries to show only those accessible to the user, plus restricted ones
 * Restricted entries still appear but are marked as non-interactive
 */
export function categorizeEntriesForUser(
    entries: DepartmentEntry[],
    userDepartmentId: string | undefined
): {
    accessible: DepartmentEntry[];
    restricted: DepartmentEntry[];
} {
    const accessible: DepartmentEntry[] = [];
    const restricted: DepartmentEntry[] = [];

    entries.forEach((entry) => {
        if (hasAccessToEntry(userDepartmentId, entry.departmentId)) {
            accessible.push(entry);
        } else {
            restricted.push(entry);
        }
    });

    return { accessible, restricted };
}
