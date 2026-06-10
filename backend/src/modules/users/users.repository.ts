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
  JobTitle: string | null;
  PhoneNumber: string | null;
  DepartmentId: number | null;
  CreatedAt: Date;
}

export interface CreateUserData {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
  jobTitle?: string;
  phoneNumber?: string;
  departmentId?: number;
}

export interface UpdateUserData {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: 'admin' | 'user';
  isActive?: boolean;
  jobTitle?: string;
  phoneNumber?: string;
  departmentId?: number;
}

export async function findAll(): Promise<UserRow[]> {
  const pool = await getPool();
  const result = await pool
    .request()
    .query<UserRow>(
      'SELECT Id, Email, FirstName, LastName, UserRole, IsActive, LastLoginAt, JobTitle, PhoneNumber, DepartmentId, CreatedAt FROM AppUsers ORDER BY Id'
    );
  return result.recordset;
}

export async function findById(id: number): Promise<UserRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query<UserRow>(
      'SELECT Id, Email, FirstName, LastName, UserRole, IsActive, LastLoginAt, JobTitle, PhoneNumber, DepartmentId, CreatedAt FROM AppUsers WHERE Id = @id'
    );
  return result.recordset[0] ?? null;
}

export async function findByEmail(email: string): Promise<UserRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('email', sql.NVarChar, email)
    .query<UserRow>(
      'SELECT Id, Email, FirstName, LastName, UserRole, IsActive, LastLoginAt, JobTitle, PhoneNumber, DepartmentId, CreatedAt FROM AppUsers WHERE Email = @email'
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
    .input('jobTitle', sql.NVarChar, data.jobTitle ?? null)
    .input('phoneNumber', sql.NVarChar, data.phoneNumber ?? null)
    .input('departmentId', sql.Int, data.departmentId ?? null)
    .query<UserRow>(`
      INSERT INTO AppUsers (Email, PasswordHash, FirstName, LastName, UserRole, JobTitle, PhoneNumber, DepartmentId)
      OUTPUT
        INSERTED.Id, INSERTED.Email, INSERTED.FirstName, INSERTED.LastName,
        INSERTED.UserRole, INSERTED.IsActive, INSERTED.LastLoginAt,
        INSERTED.JobTitle, INSERTED.PhoneNumber, INSERTED.DepartmentId, INSERTED.CreatedAt
      VALUES (@email, @passwordHash, @firstName, @lastName, @role, @jobTitle, @phoneNumber, @departmentId)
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
  if (data.jobTitle !== undefined) {
    req.input('jobTitle', sql.NVarChar, data.jobTitle);
    sets.push('JobTitle = @jobTitle');
  }
  if (data.phoneNumber !== undefined) {
    req.input('phoneNumber', sql.NVarChar, data.phoneNumber);
    sets.push('PhoneNumber = @phoneNumber');
  }
  if (data.departmentId !== undefined) {
    req.input('departmentId', sql.Int, data.departmentId);
    sets.push('DepartmentId = @departmentId');
  }

  await req.query(`UPDATE AppUsers SET ${sets.join(', ')} WHERE Id = @id`);
}

export async function updatePassword(id: number, passwordHash: string): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('id', sql.Int, id)
    .input('passwordHash', sql.NVarChar, passwordHash)
    .query('UPDATE AppUsers SET PasswordHash = @passwordHash, UpdatedAt = GETDATE() WHERE Id = @id');
}

// Hard delete: remove the rows that hold a NOT NULL FK to the user
// (refresh/reset tokens, favorites) and anonymize the nullable ones
// (usage logs, audit logs) so usage counts and the audit trail survive
// unlinked, then delete the user. XACT_ABORT rolls the batch back on error.
export async function remove(id: number): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      SET XACT_ABORT ON;
      BEGIN TRAN;
        DELETE FROM RefreshTokens       WHERE UserId = @id;
        DELETE FROM PasswordResetTokens WHERE UserId = @id;
        DELETE FROM FavoriteEntries     WHERE UserId = @id;
        UPDATE EntryUsageLogs SET UserId = NULL WHERE UserId = @id;
        UPDATE AuditLogs      SET UserId = NULL WHERE UserId = @id;
        DELETE FROM AppUsers WHERE Id = @id;
      COMMIT;
    `);
}
