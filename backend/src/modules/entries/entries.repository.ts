import sql from 'mssql';
import { getPool } from '../../config/db';

export const entriesRepository = {
  async findAll() {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT e.*, d.Name as DepartmentName, c.Name as CategoryName
      FROM Entries e
      LEFT JOIN Departments d ON e.DepartmentId = d.Id
      LEFT JOIN Categories c ON e.CategoryId = c.Id
      WHERE e.IsActive = 1
    `);
    return result.recordset;
  },

  async findById(id: string) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('SELECT * FROM Entries WHERE Id = @Id');
    return result.recordset[0] || null;
  },

  async create(data: any) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description || null)
      .input('LogoUrl', sql.NVarChar, data.logoUrl || null)
      .input('TargetUrl', sql.NVarChar, data.targetUrl)
      .input('EntryType', sql.NVarChar, data.entryType)
      .input('DepartmentId', sql.Int, data.departmentId)
      .input('CategoryId', sql.Int, data.categoryId || null)
      .query(`
        INSERT INTO Entries (Name, Description, LogoUrl, TargetUrl, EntryType, DepartmentId, CategoryId)
        OUTPUT INSERTED.*
        VALUES (@Name, @Description, @LogoUrl, @TargetUrl, @EntryType, @DepartmentId, @CategoryId)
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
      .input('EntryType', sql.NVarChar, data.entryType || null)
      .input('DepartmentId', sql.Int, data.departmentId || null)
      .input('CategoryId', sql.Int, data.categoryId || null)
      .input('IsActive', sql.Bit, data.isActive !== undefined ? data.isActive : null)
      .query(`
        UPDATE Entries
        SET Name = ISNULL(@Name, Name),
            Description = ISNULL(@Description, Description),
            LogoUrl = ISNULL(@LogoUrl, LogoUrl),
            TargetUrl = ISNULL(@TargetUrl, TargetUrl),
            EntryType = ISNULL(@EntryType, EntryType),
            DepartmentId = ISNULL(@DepartmentId, DepartmentId),
            CategoryId = ISNULL(@CategoryId, CategoryId),
            IsActive = ISNULL(@IsActive, IsActive),
            UpdatedAt = GETDATE()
        OUTPUT INSERTED.*
        WHERE Id = @Id
      `);
    return result.recordset[0];
  },

  async delete(id: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('DELETE FROM Entries WHERE Id = @Id');
    return true;
  }
};
