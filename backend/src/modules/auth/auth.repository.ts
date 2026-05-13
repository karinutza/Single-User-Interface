import crypto from 'crypto';
import { getPool } from '../../config/db';

export interface AppUserRow {
  Id: number;
  Email: string;
  PasswordHash: string;
  UserRole: 'admin' | 'user';
  IsActive: boolean;
}

export interface RefreshTokenRow {
  Id: number;
  UserId: number;
  UserRole: 'admin' | 'user';
}

export interface PasswordResetTokenRow {
  Id: number;
  UserId: number;
}

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export async function findByEmail(email: string): Promise<AppUserRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('email', email)
    .query<AppUserRow>(
      'SELECT Id, Email, PasswordHash, UserRole, IsActive FROM AppUsers WHERE Email = @email'
    );
  return result.recordset[0] ?? null;
}

export async function updateLastLogin(userId: number): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('id', userId)
    .query('UPDATE AppUsers SET LastLoginAt = GETDATE() WHERE Id = @id');
}

export async function createRefreshToken(
  userId: number,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('userId', userId)
    .input('tokenHash', tokenHash)
    .input('expiresAt', expiresAt)
    .query(
      'INSERT INTO RefreshTokens (UserId, TokenHash, ExpiresAt) VALUES (@userId, @tokenHash, @expiresAt)'
    );
}

export async function findRefreshToken(tokenHash: string): Promise<RefreshTokenRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('hash', tokenHash)
    .query<RefreshTokenRow>(`
      SELECT rt.Id, rt.UserId, u.UserRole
      FROM RefreshTokens rt
      JOIN AppUsers u ON u.Id = rt.UserId
      WHERE rt.TokenHash = @hash
        AND rt.RevokedAt IS NULL
        AND rt.ExpiresAt > GETDATE()
        AND u.IsActive = 1
    `);
  return result.recordset[0] ?? null;
}

export async function revokeRefreshToken(id: number): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('id', id)
    .query('UPDATE RefreshTokens SET RevokedAt = GETDATE() WHERE Id = @id');
}

export async function createPasswordResetToken(
  userId: number,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('userId', userId)
    .input('tokenHash', tokenHash)
    .input('expiresAt', expiresAt)
    .query(
      'INSERT INTO PasswordResetTokens (UserId, TokenHash, ExpiresAt) VALUES (@userId, @tokenHash, @expiresAt)'
    );
}

export async function findPasswordResetToken(
  tokenHash: string
): Promise<PasswordResetTokenRow | null> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('hash', tokenHash)
    .query<PasswordResetTokenRow>(`
      SELECT Id, UserId
      FROM PasswordResetTokens
      WHERE TokenHash = @hash
        AND UsedAt IS NULL
        AND ExpiresAt > GETDATE()
    `);
  return result.recordset[0] ?? null;
}

export async function markPasswordResetTokenUsed(id: number): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('id', id)
    .query('UPDATE PasswordResetTokens SET UsedAt = GETDATE() WHERE Id = @id');
}

export async function updatePassword(userId: number, passwordHash: string): Promise<void> {
  const pool = await getPool();
  await pool
    .request()
    .input('userId', userId)
    .input('hash', passwordHash)
    .query(
      'UPDATE AppUsers SET PasswordHash = @hash, UpdatedAt = GETDATE() WHERE Id = @userId'
    );
}
