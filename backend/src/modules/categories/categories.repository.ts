import sql from 'mssql';
import { getPool } from '../../config/db';

export const categoriesRepository = {
  async findAll() {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM Categories');
    return result.recordset;
  },

  async findById(id: string) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('SELECT * FROM Categories WHERE Id = @Id');
    return result.recordset[0] || null;
  },

  async create(data: { name: string; description?: string }) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description || null)
      .query(`
        INSERT INTO Categories (Name, Description)
        OUTPUT INSERTED.*
        VALUES (@Name, @Description)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: { name?: string; description?: string; isActive?: boolean }) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .input('Name', sql.NVarChar, data.name || null)
      .input('Description', sql.NVarChar, data.description || null)
      .input('IsActive', sql.Bit, data.isActive !== undefined ? data.isActive : null)
      .query(`
        UPDATE Categories
        SET Name = ISNULL(@Name, Name), 
            Description = ISNULL(@Description, Description),
            IsActive = ISNULL(@IsActive, IsActive)
        OUTPUT INSERTED.*
        WHERE Id = @Id
      `);
    return result.recordset[0];
  },

  async delete(id: string) {
    const pool = await getPool();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('DELETE FROM Categories WHERE Id = @Id');
    return true;
  }
};