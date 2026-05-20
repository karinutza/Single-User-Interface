import bcrypt from 'bcryptjs';
import sql from 'mssql';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const config: sql.config = {
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { trustServerCertificate: true },
};

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'ChangeMe123!';
const ADMIN_FIRST = 'Admin';
const ADMIN_LAST = 'User';

async function main() {
  const pool = await sql.connect(config);

  const existing = await pool
    .request()
    .input('email', sql.NVarChar, ADMIN_EMAIL)
    .query('SELECT Id FROM AppUsers WHERE Email = @email');

  if (existing.recordset.length > 0) {
    console.log(`User ${ADMIN_EMAIL} already exists (Id=${existing.recordset[0].Id}). Aborting.`);
    await pool.close();
    return;
  }

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const result = await pool
    .request()
    .input('email', sql.NVarChar, ADMIN_EMAIL)
    .input('hash', sql.NVarChar, hash)
    .input('first', sql.NVarChar, ADMIN_FIRST)
    .input('last', sql.NVarChar, ADMIN_LAST)
    .query(`
      INSERT INTO AppUsers (Email, PasswordHash, FirstName, LastName, UserRole)
      OUTPUT INSERTED.Id
      VALUES (@email, @hash, @first, @last, 'admin')
    `);

  console.log(`Admin created — Id: ${result.recordset[0].Id}`);
  console.log(`Email:    ${ADMIN_EMAIL}`);
  console.log(`Password: ${ADMIN_PASSWORD}`);
  console.log('Change the password immediately after first login.');

  await pool.close();
}

main().catch((err) => { console.error(err); process.exit(1); });
