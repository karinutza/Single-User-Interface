import sql from 'mssql';
import { getPool } from '../../config/db';

export interface EntryUsageLogRow {
  Id: number;
  EntryId: number;
  UserId: number | null;
  OpenedAt: Date;
  EntryName: string | null;
  UserFirstName: string | null;
  UserLastName: string | null;
  UserEmail: string | null;
}

export interface CreateEntryUsageLogData {
  entryId: number;
  userId?: number | null;
}

export interface MostUsedEntryRow {
  EntryId: number;
  EntryName: string;
  DepartmentName: string | null;
  OpenCount: number;
  LastOpenedAt: Date;
}

export interface EntryUsageLogFilters {
  entryId?: number;
  userId?: number;
  limit?: number;
  offset?: number;
}

export const entryUsageLogsRepository = {
  async create(data: CreateEntryUsageLogData): Promise<EntryUsageLogRow> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('entryId', sql.Int, data.entryId)
      .input('userId', sql.Int, data.userId ?? null)
      .query<EntryUsageLogRow>(`
        INSERT INTO EntryUsageLogs (EntryId, UserId)
        OUTPUT
          INSERTED.Id,
          INSERTED.EntryId,
          INSERTED.UserId,
          INSERTED.OpenedAt,
          NULL AS EntryName,
          NULL AS UserFirstName,
          NULL AS UserLastName,
          NULL AS UserEmail
        VALUES (@entryId, @userId)
      `);

    return result.recordset[0];
  },

  async findAll(filters: EntryUsageLogFilters = {}): Promise<{ rows: EntryUsageLogRow[]; total: number }> {
    const { entryId, userId, limit = 100, offset = 0 } = filters;
    const pool = await getPool();

    const req = pool
      .request()
      .input('limit', sql.Int, limit)
      .input('offset', sql.Int, offset);

    const conditions: string[] = [];
    if (entryId !== undefined) {
      req.input('entryId', sql.Int, entryId);
      conditions.push('eul.EntryId = @entryId');
    }
    if (userId !== undefined) {
      req.input('userId', sql.Int, userId);
      conditions.push('eul.UserId = @userId');
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await req.query<EntryUsageLogRow & { TotalCount: number }>(`
      SELECT
        eul.Id,
        eul.EntryId,
        eul.UserId,
        eul.OpenedAt,
        e.Name AS EntryName,
        u.FirstName AS UserFirstName,
        u.LastName AS UserLastName,
        u.Email AS UserEmail,
        COUNT(*) OVER() AS TotalCount
      FROM EntryUsageLogs eul
      INNER JOIN Entries e ON eul.EntryId = e.Id
      LEFT JOIN AppUsers u ON eul.UserId = u.Id
      ${where}
      ORDER BY eul.OpenedAt DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

    const total = result.recordset[0]?.TotalCount ?? 0;
    return { rows: result.recordset, total };
  },

  async findMostUsed(limit = 20): Promise<MostUsedEntryRow[]> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('limit', sql.Int, limit)
      .query<MostUsedEntryRow>(`
        SELECT TOP (@limit)
          eul.EntryId,
          e.Name AS EntryName,
          d.Name AS DepartmentName,
          COUNT(*) AS OpenCount,
          MAX(eul.OpenedAt) AS LastOpenedAt
        FROM EntryUsageLogs eul
        INNER JOIN Entries e ON eul.EntryId = e.Id
        LEFT JOIN Departments d ON e.DepartmentId = d.Id
        GROUP BY eul.EntryId, e.Name, d.Name
        ORDER BY OpenCount DESC, LastOpenedAt DESC
      `);

    return result.recordset;
  }
};
