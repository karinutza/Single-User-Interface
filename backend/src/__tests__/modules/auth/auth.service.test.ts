import crypto from 'crypto';
import * as authRepo from '../../../modules/auth/auth.repository';
import * as authService from '../../../modules/auth/auth.service';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(() => 'mocked.jwt.token'),
}));

jest.mock('../../../config/env', () => ({
  env: {
    JWT_SECRET: 'test-secret',
    JWT_EXPIRES_IN: '8h',
    REFRESH_TOKEN_EXPIRES_IN: '7d',
  },
}));

jest.mock('../../../modules/auth/auth.repository', () => ({
  findByEmail: jest.fn(),
  updateLastLogin: jest.fn(),
  createRefreshToken: jest.fn(),
  findRefreshToken: jest.fn(),
  revokeRefreshToken: jest.fn(),
  createPasswordResetToken: jest.fn(),
  findPasswordResetToken: jest.fn(),
  markPasswordResetTokenUsed: jest.fn(),
  updatePassword: jest.fn(),
  hashToken: (raw: string) => crypto.createHash('sha256').update(raw).digest('hex'),
}));

import bcrypt from 'bcryptjs';

const repo = authRepo as jest.Mocked<typeof authRepo>;
const bcryptMock = bcrypt as jest.Mocked<typeof bcrypt>;

const activeUser = {
  Id: 1,
  Email: 'user@test.com',
  PasswordHash: 'hashed',
  UserRole: 'user' as const,
  IsActive: true,
};

beforeEach(() => jest.clearAllMocks());

// ─── login ───────────────────────────────────────────────────────────────────
describe('login()', () => {
  it('throws 401 when user is not found', async () => {
    repo.findByEmail.mockResolvedValue(null);
    await expect(authService.login('x@x.com', 'pw')).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('throws 401 when user is inactive', async () => {
    repo.findByEmail.mockResolvedValue({ ...activeUser, IsActive: false });
    await expect(authService.login('x@x.com', 'pw')).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('throws 401 when password does not match', async () => {
    repo.findByEmail.mockResolvedValue(activeUser);
    bcryptMock.compare.mockResolvedValue(false as never);
    await expect(authService.login('x@x.com', 'wrong')).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('returns accessToken and refreshToken on valid credentials', async () => {
    repo.findByEmail.mockResolvedValue(activeUser);
    bcryptMock.compare.mockResolvedValue(true as never);
    repo.createRefreshToken.mockResolvedValue();
    repo.updateLastLogin.mockResolvedValue();

    const result = await authService.login('user@test.com', 'correct');

    expect(result).toHaveProperty('accessToken');
    expect(result).toHaveProperty('refreshToken');
    expect(typeof result.refreshToken).toBe('string');
  });

  it('stores a hashed refresh token and updates last login', async () => {
    repo.findByEmail.mockResolvedValue(activeUser);
    bcryptMock.compare.mockResolvedValue(true as never);
    repo.createRefreshToken.mockResolvedValue();
    repo.updateLastLogin.mockResolvedValue();

    const result = await authService.login('user@test.com', 'correct');

    const expectedHash = crypto.createHash('sha256').update(result.refreshToken).digest('hex');
    expect(repo.createRefreshToken).toHaveBeenCalledWith(
      activeUser.Id,
      expectedHash,
      expect.any(Date)
    );
    expect(repo.updateLastLogin).toHaveBeenCalledWith(activeUser.Id);
  });
});

// ─── refresh ─────────────────────────────────────────────────────────────────
describe('refresh()', () => {
  it('throws 401 when refresh token is not found or expired', async () => {
    repo.findRefreshToken.mockResolvedValue(null);
    await expect(authService.refresh('badtoken')).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('returns a new accessToken on valid refresh token', async () => {
    repo.findRefreshToken.mockResolvedValue({
      Id: 10,
      UserId: 1,
      UserRole: 'user',
    });

    const result = await authService.refresh('validtoken');
    expect(result).toHaveProperty('accessToken');
  });
});

// ─── logout ──────────────────────────────────────────────────────────────────
describe('logout()', () => {
  it('does nothing when token is not found (idempotent)', async () => {
    repo.findRefreshToken.mockResolvedValue(null);
    await expect(authService.logout('unknowntoken')).resolves.toBeUndefined();
    expect(repo.revokeRefreshToken).not.toHaveBeenCalled();
  });

  it('revokes the token when found', async () => {
    repo.findRefreshToken.mockResolvedValue({ Id: 5, UserId: 1, UserRole: 'user' });
    repo.revokeRefreshToken.mockResolvedValue();

    await authService.logout('validtoken');
    expect(repo.revokeRefreshToken).toHaveBeenCalledWith(5);
  });
});

// ─── forgotPassword ──────────────────────────────────────────────────────────
describe('forgotPassword()', () => {
  it('throws 404 when email not found', async () => {
    repo.findByEmail.mockResolvedValue(null);
    await expect(authService.forgotPassword('no@one.com')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('returns a resetToken and stores the hash', async () => {
    repo.findByEmail.mockResolvedValue(activeUser);
    repo.createPasswordResetToken.mockResolvedValue();

    const result = await authService.forgotPassword('user@test.com');

    expect(result).toHaveProperty('resetToken');
    expect(typeof result.resetToken).toBe('string');

    const expectedHash = crypto.createHash('sha256').update(result.resetToken).digest('hex');
    expect(repo.createPasswordResetToken).toHaveBeenCalledWith(
      activeUser.Id,
      expectedHash,
      expect.any(Date)
    );
  });
});

// ─── resetPassword ───────────────────────────────────────────────────────────
describe('resetPassword()', () => {
  it('throws 400 when reset token is invalid or expired', async () => {
    repo.findPasswordResetToken.mockResolvedValue(null);
    await expect(authService.resetPassword('badtoken', 'newpass')).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('updates password and marks token as used', async () => {
    repo.findPasswordResetToken.mockResolvedValue({ Id: 3, UserId: 1 });
    bcryptMock.hash.mockResolvedValue('newhash' as never);
    repo.updatePassword.mockResolvedValue();
    repo.markPasswordResetTokenUsed.mockResolvedValue();

    await authService.resetPassword('validtoken', 'newpass');

    expect(repo.updatePassword).toHaveBeenCalledWith(1, 'newhash');
    expect(repo.markPasswordResetTokenUsed).toHaveBeenCalledWith(3);
  });
});
