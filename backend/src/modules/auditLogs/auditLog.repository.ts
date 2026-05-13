import sql from 'mssql';
import { getPool } from '../../config/db';

export interface AuditLogRow {
  Id: number;
  UserId: number | null;
  Action: string;
  EntityType: string;
  EntityId: number | null;
  Details: string | null;
  IpAddress: string | null;
  CreatedAt: Date;
  FirstName: string | null;
  LastName: string | null;
  Email: string | null;
}

export interface CreateAuditLogData {
  userId: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: string | null;
  ipAddress?: string | null;
}

export interface AuditLogFilters {
  entityType?: string;
  userId?: number;
  action?: string;
  limit?: number;
  offset?: number;
}

export async function create(data: CreateAuditLogData): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('userId', sql.Int, data.userId ?? null)
    .input('action', sql.NVarChar, data.action)
    .input('entityType', sql.NVarChar, data.entityType)
    .input('entityId', sql.Int, data.entityId ?? null)
    .input('details', sql.NVarChar(sql.MAX), data.details ?? null)
    .input('ipAddress', sql.NVarChar, data.ipAddress ?? null)
    .query(`
      INSERT INTO AuditLogs (UserId, Action, EntityType, EntityId, Details, IpAddress)
      VALUES (@userId, @action, @entityType, @entityId, @details, @ipAddress)
    `);
}

export async function findAll(filters: AuditLogFilters = {}): Promise<{ rows: AuditLogRow[]; total: number }> {
  const { entityType, userId, action, limit = 100, offset = 0 } = filters;
  const pool = await getPool();

  const req = pool.request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset);

  const conditions: string[] = [];
  if (entityType) {
    req.input('entityType', sql.NVarChar, entityType);
    conditions.push('al.EntityType = @entityType');
  }
  if (userId !== undefined) {
    req.input('userId', sql.Int, userId);
    conditions.push('al.UserId = @userId');
  }
  if (action) {
    req.input('action', sql.NVarChar, action);
    conditions.push('al.Action = @action');
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await req.query<AuditLogRow & { TotalCount: number }>(`
    SELECT
      al.Id, al.UserId, al.Action, al.EntityType, al.EntityId,
      al.Details, al.IpAddress, al.CreatedAt,
      u.FirstName, u.LastName, u.Email,
      COUNT(*) OVER() AS TotalCount
    FROM AuditLogs al
    LEFT JOIN AppUsers u ON al.UserId = u.Id
    ${where}
    ORDER BY al.CreatedAt DESC
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
  `);

  const total = result.recordset[0]?.TotalCount ?? 0;
  return { rows: result.recordset, total };
}
