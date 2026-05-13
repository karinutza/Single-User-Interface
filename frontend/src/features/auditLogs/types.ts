export interface AuditLog {
    id: number;
    userId: number | null;
    userEmail: string | null;
    userFirstName: string | null;
    userLastName: string | null;
    action: string;
    entityType: string;
    entityId: number | null;
    details: string | null;
    ipAddress: string | null;
    createdAt: string;
}

export interface AuditLogFilters {
    entityType?: string;
    userId?: number;
    action?: string;
    limit?: number;
    offset?: number;
}

export interface AuditLogsResponse {
    data: AuditLog[];
    total: number;
}
