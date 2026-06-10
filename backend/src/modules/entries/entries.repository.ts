import sql from 'mssql';
import { getPool } from '../../config/db';

// Explicit column list so we never ship the raw LogoData bytes in list/detail JSON.
// HasLogo is a computed flag the frontend uses to decide whether to load the served logo.
const ENTRY_COLUMNS = `
  e.Id, e.Name, e.Description, e.LogoUrl, e.TargetUrl,
  e.DepartmentId, e.CategoryId, e.IsActive, e.CreatedAt, e.UpdatedAt,
  CAST(CASE WHEN e.LogoData IS NOT NULL THEN 1 ELSE 0 END AS BIT) AS HasLogo
`;

// Same column set for OUTPUT INSERTED on create/update (aliased to the INSERTED table).
const INSERTED_COLUMNS = ENTRY_COLUMNS.replace(/\be\./g, 'INSERTED.');

export const entriesRepository = {
  async findAll() {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ${ENTRY_COLUMNS}, d.Name as DepartmentName, c.Name as CategoryName
      FROM Entries e
      LEFT JOIN Departments d ON e.DepartmentId = d.Id
      LEFT JOIN Categories c ON e.CategoryId = c.Id
    `);
    return result.recordset;
  },

  async findById(id: string) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query(`SELECT ${ENTRY_COLUMNS} FROM Entries e WHERE e.Id = @Id`);
    return result.recordset[0] || null;
  },

  async create(data: any) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description || null)
      .input('LogoUrl', sql.NVarChar, data.logoUrl || null)
      .input('TargetUrl', sql.NVarChar, data.targetUrl)
      .input('DepartmentId', sql.Int, data.departmentId)
      .input('CategoryId', sql.Int, data.categoryId || null)
      .query(`
        INSERT INTO Entries (Name, Description, LogoUrl, TargetUrl, DepartmentId, CategoryId)
        OUTPUT ${INSERTED_COLUMNS}
        VALUES (@Name, @Description, @LogoUrl, @TargetUrl, @DepartmentId, @CategoryId)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: any) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .input('Name', sql.NVarChar, data.name || null)
      .input('Description', sql.NVarChar, data.description || null)
      .input('LogoUrl', sql.NVarChar, data.logoUrl || null)
      .input('TargetUrl', sql.NVarChar, data.targetUrl || null)
      .input('DepartmentId', sql.Int, data.departmentId || null)
      .input('CategoryId', sql.Int, data.categoryId || null)
      .input('IsActive', sql.Bit, data.isActive !== undefined ? data.isActive : null)
      .query(`
        UPDATE Entries
        SET Name = ISNULL(@Name, Name),
            Description = ISNULL(@Description, Description),
            LogoUrl = ISNULL(@LogoUrl, LogoUrl),
            TargetUrl = ISNULL(@TargetUrl, TargetUrl),
            DepartmentId = ISNULL(@DepartmentId, DepartmentId),
            CategoryId = ISNULL(@CategoryId, CategoryId),
            IsActive = ISNULL(@IsActive, IsActive),
            UpdatedAt = GETDATE()
        OUTPUT ${INSERTED_COLUMNS}
        WHERE Id = @Id
      `);
    return result.recordset[0];
  },

  // Hard delete: remove the entry and the rows that reference it (favorites,
  // usage logs) in one transaction. XACT_ABORT rolls the whole batch back on
  // any error. AuditLogs.EntityId is not a real FK, so historical audit rows
  // are intentionally left pointing at the now-gone id.
  async delete(id: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query(`
        SET XACT_ABORT ON;
        BEGIN TRAN;
          DELETE FROM FavoriteEntries WHERE EntryId = @Id;
          DELETE FROM EntryUsageLogs WHERE EntryId = @Id;
          DELETE FROM Entries WHERE Id = @Id;
        COMMIT;
      `);
    return true;
  },

  async setLogo(id: string, buffer: Buffer, contentType: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .input('Data', sql.VarBinary(sql.MAX), buffer)
      .input('Type', sql.NVarChar, contentType)
      .query(`
        UPDATE Entries
        SET LogoData = @Data,
            LogoContentType = @Type,
            UpdatedAt = GETDATE()
        WHERE Id = @Id
      `);
    return true;
  },

  async getLogo(id: string): Promise<{ data: Buffer; contentType: string } | null> {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('SELECT LogoData, LogoContentType FROM Entries WHERE Id = @Id');
    const row = result.recordset[0];
    if (!row || !row.LogoData) return null;
    return { data: row.LogoData as Buffer, contentType: row.LogoContentType as string };
  },

  async clearLogo(id: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query(`
        UPDATE Entries
        SET LogoData = NULL,
            LogoContentType = NULL,
            UpdatedAt = GETDATE()
        WHERE Id = @Id
      `);
    return true;
  }
};
