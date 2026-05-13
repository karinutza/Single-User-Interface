import { Request, Response, NextFunction } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin';
import { ApiError } from '../../utils/ApiError';

const mockNext = jest.fn() as jest.MockedFunction<NextFunction>;

function makeReq(user?: { id: string; role: 'admin' | 'user' }): Partial<Request> {
  return { user } as Partial<Request>;
}

beforeEach(() => mockNext.mockClear());

describe('requireAdmin', () => {
  it('calls next() with no args when user is admin', () => {
    requireAdmin(makeReq({ id: '1', role: 'admin' }) as Request, {} as Response, mockNext);
    expect(mockNext).toHaveBeenCalledWith();
  });

  it('calls next with 403 when user role is user', () => {
    requireAdmin(makeReq({ id: '2', role: 'user' }) as Request, {} as Response, mockNext);
    const err = mockNext.mock.calls[0][0] as unknown as ApiError;
    expect(err.statusCode).toBe(403);
  });

  it('calls next with 403 when req.user is undefined', () => {
    requireAdmin(makeReq(undefined) as Request, {} as Response, mockNext);
    const err = mockNext.mock.calls[0][0] as unknown as ApiError;
    expect(err.statusCode).toBe(403);
  });
});
