import sql from 'mssql';

// Aceste date vor fi citite din fișierul tău .env
const dbConfig: sql.config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'parola_secreta',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'SingleUserDB',
  options: {
    encrypt: true, // Folosit pentru Azure. Setează false dacă ai probleme local.
    trustServerCertificate: true // Obligatoriu pentru servere locale de dev
  }
};

let pool: sql.ConnectionPool | null = null;

export const getConnection = async () => {
  try {
    if (pool) {
      return pool; // Dacă conexiunea există deja, o refolosim
    }
    pool = await sql.connect(dbConfig);
    console.log('✅ Conectat cu succes la Microsoft SQL Server!');
    return pool;
  } catch (err) {
    console.error('❌ Eroare la conectarea cu baza de date: ', err);
    throw err;
  }
};