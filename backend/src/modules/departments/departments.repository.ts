import sql from 'mssql';
import { getConnection } from '../../config/db';

export const departmentsRepository = {
  async findAll() {
    const pool = await getConnection();
    const result = await pool.request().query('SELECT * FROM Departments');
    return result.recordset;
  },

  async findById(id: string) {
    const pool = await getConnection();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('SELECT * FROM Departments WHERE Id = @Id');
    return result.recordset[0] || null;
  },

  async findByName(name: string) {
    const pool = await getConnection();
    const result = await pool.request()
      .input('Name', sql.NVarChar, name)
      .query('SELECT * FROM Departments WHERE Name = @Name');
    return result.recordset[0] || null;
  },

  async create(data: { name: string; description?: string }) {
    const pool = await getConnection();
    const result = await pool.request()
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description || null)
      .query(`
        INSERT INTO Departments (Name, Description)
        OUTPUT INSERTED.*
        VALUES (@Name, @Description)
      `);
    return result.recordset[0];
  },

  async update(id: string, data: { name?: string; description?: string }) {
    const pool = await getConnection();
    const result = await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .input('Name', sql.NVarChar, data.name)
      .input('Description', sql.NVarChar, data.description || null)
      .query(`
        UPDATE Departments
        SET Name = ISNULL(@Name, Name), 
            Description = ISNULL(@Description, Description)
        OUTPUT INSERTED.*
        WHERE Id = @Id
      `);
    return result.recordset[0];
  },

  async delete(id: string) {
    const pool = await getConnection();
    await pool.request()
      .input('Id', sql.Int, parseInt(id))
      .query('DELETE FROM Departments WHERE Id = @Id');
    return true;
  }
};