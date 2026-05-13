import { getPool } from './config/db';
import { env } from './config/env';
import app from './app';

async function start() {
  await getPool();
  console.log('Connected to MSSQL');

  const server = app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });

  process.on('SIGTERM', () => {
    server.close(() => process.exit(0));
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
