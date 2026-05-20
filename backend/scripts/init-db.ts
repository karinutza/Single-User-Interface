import sql from 'mssql';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const config: sql.config = {
  server: process.env.DB_SERVER || 'localhost',
  port: parseInt(process.env.DB_PORT || '1433'),
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD,
  options: { trustServerCertificate: true },
};

async function main() {
  const pool = await sql.connect(config);

  try {
    console.log('Reading db-init.sql...');
    const sqlScript = fs.readFileSync(path.resolve(__dirname, '../../db-init.sql'), 'utf8');

    console.log('Executing database initialization script...');
    const batches = sqlScript.split(/\nGO\n/i).filter((b) => b.trim());
    for (const batch of batches) {
      if (batch.trim()) {
        await pool.batch(batch);
      }
    }

    console.log('Database initialization complete!');
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  } finally {
    await pool.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
