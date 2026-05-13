import sql from 'mssql';
import { getPool } from '../../config/db';

export interface UserRow {
  Id: number;
  Email: string;
  FirstName: string;
  LastName: string;
  UserRole: 'admin' | 'user';
  IsActive: boolean;
  LastLoginAt: Date | null;
  CreatedAt: Date;
}

export interface CreateUserData {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
}

export interface UpdateUserData {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: 'admin' | 'user';
  isActive?: boolean;
}

export async function findAll(): Promise<UserRow[]> {
  const pool = await getPool();
  const result = await pool
    .request()
    .query<UserRow>(
      'SELECT Id, Email, FirstName, LastName, UserRole, IsActive, LastLoginAt, CreatedAt FROM AppUsers ORDER BY Id'
    );
  return result.recordset;
}

export async function findById(id: number): Promise<UserRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query<UserRow>(
      'SELECT Id, Email, FirstName, LastName, UserRole, IsActive, LastLoginAt, CreatedAt FROM AppUsers WHERE Id = @id'
    );
  return result.recordset[0] ?? null;
}

export async function findByEmail(email: string): Promise<UserRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('email', sql.NVarChar, email)
    .query<UserRow>(
      'SELECT Id, Email, FirstName, LastName, UserRole, IsActive, LastLoginAt, CreatedAt FROM AppUsers WHERE Email = @email'
    );
  return result.recordset[0] ?? null;
}

export async function create(data: CreateUserData): Promise<UserRow> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('email', sql.NVarChar, data.email)
    .input('passwordHash', sql.NVarChar, data.passwordHash)
    .input('firstName', sql.NVarChar, data.firstName)
    .input('lastName', sql.NVarChar, data.lastName)
    .input('role', sql.NVarChar, data.role)
    .query<UserRow>(`
      INSERT INTO AppUsers (Email, PasswordHash, FirstName, LastName, UserRole)
      OUTPUT
        INSERTED.Id, INSERTED.Email, INSERTED.FirstName, INSERTED.LastName,
        INSERTED.UserRole, INSERTED.IsActive, INSERTED.LastLoginAt, INSERTED.CreatedAt
      VALUES (@email, @passwordHash, @firstName, @lastName, @role)
    `);
  return result.recordset[0];
}

export async function update(id: number, data: UpdateUserData): Promise<void> {
  const pool = await getPool();
  const req = pool.request().input('id', sql.Int, id);
  const sets: string[] = ['UpdatedAt = GETDATE()'];

  if (data.email !== undefined) {
    req.input('email', sql.NVarChar, data.email);
    sets.push('Email = @email');
  }
  if (data.firstName !== undefined) {
    req.input('firstName', sql.NVarChar, data.firstName);
    sets.push('FirstName = @firstName');
  }
  if (data.lastName !== undefined) {
    req.input('lastName', sql.NVarChar, data.lastName);
    sets.push('LastName = @lastName');
  }
  if (data.role !== undefined) {
    req.input('role', sql.NVarChar, data.role);
    sets.push('UserRole = @role');
  }
  if (data.isActive !== undefined) {
    req.input('isActive', sql.Bit, data.isActive ? 1 : 0);
    sets.push('IsActive = @isActive');
  }

  await req.query(`UPDATE AppUsers SET ${sets.join(', ')} WHERE Id = @id`);
}

export async function deactivate(id: number): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('id', sql.Int, id)
    .query('UPDATE AppUsers SET IsActive = 0, UpdatedAt = GETDATE() WHERE Id = @id');
}
