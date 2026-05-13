import { getPool } from '../../config/db';

export interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  role: 'admin' | 'user';
}

export async function findByUsername(username: string): Promise<UserRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('username', username)
    .query<UserRow>(
      'SELECT id, username, password_hash, role FROM Users WHERE username = @username'
    );
  return result.recordset[0] ?? null;
}
