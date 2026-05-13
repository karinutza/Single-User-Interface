import sql from 'mssql';
import { getConnection } from '../../config/db';

export const usersRepository = {
  async findByEmail(email: string) {
    const pool = await getConnection();
    const result = await pool.request()
      .input('Email', sql.NVarChar, email)
      .query('SELECT * FROM Users WHERE Email = @Email');
    
    return result.recordset[0] || null;
  }
};
