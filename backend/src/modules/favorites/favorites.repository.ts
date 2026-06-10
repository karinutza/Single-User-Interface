import sql from 'mssql';
import { getPool } from '../../config/db';

export const favoritesRepository = {
  async findByUserId(userId: number) {
    const pool = await getPool();
    const result = await pool.request()
      .input('UserId', sql.Int, userId)
      .query(`
        SELECT
          e.Id, e.Name, e.Description, e.LogoUrl, e.TargetUrl,
          e.DepartmentId, e.CategoryId, e.IsActive, e.CreatedAt, e.UpdatedAt,
          CAST(CASE WHEN e.LogoData IS NOT NULL THEN 1 ELSE 0 END AS BIT) AS HasLogo,
          d.Name as DepartmentName, c.Name as CategoryName
        FROM FavoriteEntries fe
        INNER JOIN Entries e ON fe.EntryId = e.Id
        LEFT JOIN Departments d ON e.DepartmentId = d.Id
        LEFT JOIN Categories c ON e.CategoryId = c.Id
        WHERE fe.UserId = @UserId AND e.IsActive = 1
      `);
    return result.recordset;
  },

  async checkIfExists(userId: number, entryId: number) {
    const pool = await getPool();
    const result = await pool.request()
      .input('UserId', sql.Int, userId)
      .input('EntryId', sql.Int, entryId)
      .query('SELECT 1 FROM FavoriteEntries WHERE UserId = @UserId AND EntryId = @EntryId');
    return result.recordset.length > 0;
  },

  async create(userId: number, entryId: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('UserId', sql.Int, userId)
      .input('EntryId', sql.Int, entryId)
      .query('INSERT INTO FavoriteEntries (UserId, EntryId) VALUES (@UserId, @EntryId)');
  },

  async delete(userId: number, entryId: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('UserId', sql.Int, userId)
      .input('EntryId', sql.Int, entryId)
      .query('DELETE FROM FavoriteEntries WHERE UserId = @UserId AND EntryId = @EntryId');
  }
};
