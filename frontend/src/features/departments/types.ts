/**
 * Department Management System Types
 *
 * This file defines all TypeScript interfaces and types used throughout
 * the department management application, matching the database schema.
 */

/* ── Base Entry Type ─────────────────────────────────────────── */

export type EntryType =
  | "app"
  | "link"
  | "request"
  | "reporting"
  | "production";

export interface Entry {
  id: number | string;
  name: string;
  type: EntryType;
  logo?: string; // Emoji or icon
  description?: string;
  link?: string; // URL to external app/link
  departmentId?: number;
  categoryId?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/* ── Category Type ───────────────────────────────────────────── */

export interface Category {
  id: number;
  name: string;
  icon?: string; // Emoji icon
  description?: string;
  departmentId: number;
  entries: Entry[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/* ── Subdepartment Type ──────────────────────────────────────── */

export interface Subdepartment {
  id: number;
  name: string;
  icon?: string; // Emoji icon
  description?: string;
  parentDepartmentId: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/* ── Department Type ─────────────────────────────────────────── */

export interface Department {
  id: number;
  name: string;
  description?: string;
  parentDepartmentId?: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * DepartmentWithRelations
 *
 * Department with all related data populated:
 * - Categories with entries
 * - Subdepartments
 * - Reporting/Production entries
 *
 * Used for displaying complete department pages
 */
export interface DepartmentWithRelations extends Department {
  categories: Category[];
  subdepartments: Subdepartment[];
  reportingProduction: Entry[];
}

/**
 * DepartmentWithEntries
 *
 * Simplified department type with just entries at root level
 * Used for dashboard/list views
 */
export interface DepartmentWithEntries extends Department {
  entries: Entry[];
}

/* ── User Type ───────────────────────────────────────────────── */

export type UserRole = "admin" | "user" | "guest";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/* ── API Request/Response Types ──────────────────────────────── */

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

/* ── Form Types ──────────────────────────────────────────────── */

export interface CreateCategoryInput {
  name: string;
  icon?: string;
  description?: string;
  departmentId: number;
}

export interface UpdateCategoryInput {
  name?: string;
  icon?: string;
  description?: string;
}

export interface CreateEntryInput {
  name: string;
  type: EntryType;
  logo?: string;
  description?: string;
  link?: string;
  categoryId: number;
}

export interface UpdateEntryInput {
  name?: string;
  type?: EntryType;
  logo?: string;
  description?: string;
  link?: string;
}

export interface CreateDepartmentInput {
  name: string;
  icon?: string;
  description?: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  icon?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateSubdepartmentInput {
  name: string;
  icon?: string;
  description?: string;
  parentDepartmentId: number;
}

export interface UpdateSubdepartmentInput {
  name?: string;
  icon?: string;
  description?: string;
}

/* ── Mock Data Types ─────────────────────────────────────────── */

/**
 * Mock departments for development
 * Replace with real data from backend
 */
export const MOCK_DEPARTMENTS: DepartmentWithEntries[] = [
  {
    id: 1,
    name: "Finance",
    icon: "💰",
    description: "Financial management and reporting",
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    entries: [
      {
        id: 101,
        name: "SAP Finance",
        type: "app",
        logo: "💼",
        description: "Enterprise financial management",
        link: "https://sap.com",
        isActive: true,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: 102,
        name: "Accounting Reports",
        type: "link",
        logo: "📄",
        description: "Generate and view reports",
        link: "https://reports.example.com",
        isActive: true,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
    ],
  },
  {
    id: 2,
    name: "Human Resources",
    icon: "👥",
    description: "HR management and employee services",
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    entries: [
      {
        id: 201,
        name: "HR Management System",
        type: "app",
        logo: "📊",
        description: "Employee management and payroll",
        link: "https://hrsystem.example.com",
        isActive: true,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
    ],
  },
];