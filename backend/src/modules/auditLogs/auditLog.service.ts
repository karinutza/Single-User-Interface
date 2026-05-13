import * as auditLogRepository from './auditLog.repository';
import type { CreateAuditLogData, AuditLogFilters } from './auditLog.repository';

export async function logEntry(data: CreateAuditLogData): Promise<void> {
  try {
    await auditLogRepository.create(data);
  } catch (err) {
    console.error('Audit log write failed:', err);
  }
}

export async function getAuditLogs(filters: AuditLogFilters = {}) {
  return auditLogRepository.findAll(filters);
}
