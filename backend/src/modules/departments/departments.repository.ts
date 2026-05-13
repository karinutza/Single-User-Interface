import sql from 'mssql';
import { getPool } from '../../config/db';

export const departmentsRepository = {
  async findAll() {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM Departments');
    return result.recordset;
  },

  async findById(id: string) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('SELECT * FROM Departments WHERE Id = @Id');
    return result.recordset[0] || null;
  },

  async findByName(name: string) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Name', sql.NVarChar, name)
      .query('SELECT * FROM Departments WHERE Name = @Name');
    return result.recordset[0] || null;
  },

  async create(data: { name: string; description?: string; parentDepartmentId?: number; isActive?: boolean }) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description || null)
      .input('ParentDepartmentId', sql.Int, data.parentDepartmentId || null)
      // Dacă nu trimite isActive, punem true (1) din oficiu
      .input('IsActive', sql.Bit, data.isActive !== undefined ? data.isActive : 1) 
      .query(`
        INSERT INTO Departments (Name, Description, ParentDepartmentId, IsActive)
        OUTPUT INSERTED.*
        VALUES (@Name, @Description, @ParentDepartmentId, @IsActive)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: { name?: string; description?: string; parentDepartmentId?: number; isActive?: boolean }) {
    const pool = await getPool();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .input('Name', sql.NVarChar, data.name || null)
      .input('Description', sql.NVarChar, data.description || null)
      .input('ParentDepartmentId', sql.Int, data.parentDepartmentId !== undefined ? data.parentDepartmentId : null)
      .input('IsActive', sql.Bit, data.isActive !== undefined ? data.isActive : null)
      .query(`
        UPDATE Departments
        SET Name = ISNULL(@Name, Name), 
            Description = ISNULL(@Description, Description),
            ParentDepartmentId = ISNULL(@ParentDepartmentId, ParentDepartmentId),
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
      .query('DELETE FROM Departments WHERE Id = @Id');
    return true;
  }
};