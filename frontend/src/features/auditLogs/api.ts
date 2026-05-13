import { apiClient } from '../../lib/apiClient';
import type { AuditLogsResponse, AuditLogFilters } from './types';

export async function getAuditLogs(filters: AuditLogFilters = {}): Promise<AuditLogsResponse> {
    const params = new URLSearchParams();
    if (filters.entityType) params.set('entityType', filters.entityType);
    if (filters.userId !== undefined) params.set('userId', String(filters.userId));
    if (filters.action) params.set('action', filters.action);
    if (filters.limit !== undefined) params.set('limit', String(filters.limit));
    if (filters.offset !== undefined) params.set('offset', String(filters.offset));

    const query = params.toString();
    return apiClient<AuditLogsResponse>(`/audit-logs${query ? `?${query}` : ''}`);
}
