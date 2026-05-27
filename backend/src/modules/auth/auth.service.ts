import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import {
  findByEmail,
  updateLastLogin,
  createRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  createPasswordResetToken,
  findPasswordResetToken,
  markPasswordResetTokenUsed,
  updatePassword,
  hashToken,
} from './auth.repository';
import { sendPasswordResetEmail } from '../../utils/mailer';

function parseDurationMs(str: string): number {
  const match = str.match(/^(\d+)(d|h|m|s)$/);
  if (!match) throw new Error(`Invalid duration format: ${str}`);
  const value = parseInt(match[1], 10);
  const multipliers: Record<string, number> = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
  return value * multipliers[match[2]];
}

export async function login(email: string, password: string) {
  const user = await findByEmail(email);
  if (!user || !user.IsActive) throw new ApiError(401, 'Invalid credentials');

  const match = await bcrypt.compare(password, user.PasswordHash);
  if (!match) throw new ApiError(401, 'Invalid credentials');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const accessToken = jwt.sign({ id: user.Id, role: user.UserRole }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

  const rawRefreshToken = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + parseDurationMs(env.REFRESH_TOKEN_EXPIRES_IN));
  await createRefreshToken(user.Id, hashToken(rawRefreshToken), expiresAt);
  await updateLastLogin(user.Id);

  return { accessToken, refreshToken: rawRefreshToken, userId: user.Id };
}

export async function refresh(rawToken: string) {
  const record = await findRefreshToken(hashToken(rawToken));
  if (!record) throw new ApiError(401, 'Invalid or expired refresh token');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const accessToken = jwt.sign({ id: record.UserId, role: record.UserRole }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

  return { accessToken };
}

export async function logout(rawToken: string) {
  const record = await findRefreshToken(hashToken(rawToken));
  if (record) await revokeRefreshToken(record.Id);
}

export async function forgotPassword(email: string): Promise<void> {
  const user = await findByEmail(email);
  if (!user || !user.IsActive) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 3600000);
  await createPasswordResetToken(user.Id, hashToken(rawToken), expiresAt);
  await sendPasswordResetEmail(user.Email, rawToken);
}

export async function resetPassword(rawToken: string, newPassword: string) {
  const record = await findPasswordResetToken(hashToken(rawToken));
  if (!record) throw new ApiError(400, 'Invalid or expired reset token');

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await updatePassword(record.UserId, passwordHash);
  await markPasswordResetTokenUsed(record.Id);
}
