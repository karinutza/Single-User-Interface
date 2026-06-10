import * as usersRepo from '../../../modules/users/users.repository';
import * as usersService from '../../../modules/users/users.service';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(() => Promise.resolve('hashed-password')),
}));

jest.mock('../../../modules/users/users.repository', () => ({
  findAll: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  updatePassword: jest.fn(),
  remove: jest.fn(),
}));

const repo = usersRepo as jest.Mocked<typeof usersRepo>;

const mockUser = {
  Id: 1,
  Email: 'user@test.com',
  FirstName: 'Test',
  LastName: 'User',
  UserRole: 'user' as const,
  IsActive: true,
  LastLoginAt: null,
  JobTitle: null,
  PhoneNumber: null,
  DepartmentId: null,
  CreatedAt: new Date(),
};

beforeEach(() => jest.clearAllMocks());

// ─── getUsers ─────────────────────────────────────────────────────────────────
describe('getUsers()', () => {
  it('returns all users from repository', async () => {
    repo.findAll.mockResolvedValue([mockUser]);
    const result = await usersService.getUsers();
    expect(result).toEqual([mockUser]);
    expect(repo.findAll).toHaveBeenCalledTimes(1);
  });
});

// ─── getUserById ──────────────────────────────────────────────────────────────
describe('getUserById()', () => {
  it('throws 404 when user is not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(usersService.getUserById(99)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('returns the user when found', async () => {
    repo.findById.mockResolvedValue(mockUser);
    const result = await usersService.getUserById(1);
    expect(result).toEqual(mockUser);
  });
});

// ─── createUser ───────────────────────────────────────────────────────────────
describe('createUser()', () => {
  it('throws 409 when email is already in use', async () => {
    repo.findByEmail.mockResolvedValue(mockUser);
    await expect(
      usersService.createUser({ email: 'user@test.com', password: 'pw', firstName: 'A', lastName: 'B' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('hashes the password and calls create()', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockResolvedValue(mockUser);

    await usersService.createUser({
      email: 'new@test.com',
      password: 'plaintext',
      firstName: 'New',
      lastName: 'User',
    });

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ passwordHash: 'hashed-password', email: 'new@test.com' })
    );
  });

  it('defaults role to "user" when not provided', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockResolvedValue(mockUser);

    await usersService.createUser({
      email: 'new@test.com',
      password: 'pw',
      firstName: 'A',
      lastName: 'B',
    });

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'user' })
    );
  });

  it('uses provided role when given', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockResolvedValue({ ...mockUser, UserRole: 'admin' });

    await usersService.createUser({
      email: 'admin@test.com',
      password: 'pw',
      firstName: 'A',
      lastName: 'B',
      role: 'admin',
    });

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'admin' })
    );
  });
});

// ─── updateUser ───────────────────────────────────────────────────────────────
describe('updateUser()', () => {
  it('throws 404 when user is not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(
      usersService.updateUser(99, { firstName: 'X' })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('calls update() and returns the refreshed user', async () => {
    const updated = { ...mockUser, FirstName: 'Updated' };
    repo.findById
      .mockResolvedValueOnce(mockUser)
      .mockResolvedValueOnce(updated);
    repo.update.mockResolvedValue();

    const result = await usersService.updateUser(1, { firstName: 'Updated' });

    expect(repo.update).toHaveBeenCalledWith(1, { firstName: 'Updated' });
    expect(result).toEqual(updated);
  });
});

// ─── changeUserPassword ───────────────────────────────────────────────────────
describe('changeUserPassword()', () => {
  it('throws 404 when user is not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(
      usersService.changeUserPassword(99, 'newpassword')
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(repo.updatePassword).not.toHaveBeenCalled();
  });

  it('hashes the new password and calls updatePassword() with the user id', async () => {
    repo.findById.mockResolvedValue(mockUser);
    repo.updatePassword.mockResolvedValue();

    await usersService.changeUserPassword(1, 'newplaintext');

    expect(repo.updatePassword).toHaveBeenCalledWith(1, 'hashed-password');
  });
});

// ─── deleteUser ───────────────────────────────────────────────────────────────
describe('deleteUser()', () => {
  it('throws 400 and does not delete when acting on your own account', async () => {
    await expect(usersService.deleteUser(1, 1)).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(repo.findById).not.toHaveBeenCalled();
    expect(repo.remove).not.toHaveBeenCalled();
  });

  it('throws 404 when user is not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(usersService.deleteUser(99, 2)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('calls remove() with the correct id', async () => {
    repo.findById.mockResolvedValue(mockUser);
    repo.remove.mockResolvedValue();

    await usersService.deleteUser(1, 2);
    expect(repo.remove).toHaveBeenCalledWith(1);
  });
});
