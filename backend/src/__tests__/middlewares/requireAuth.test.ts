import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { requireAuth } from '../../middlewares/requireAuth';
import { ApiError } from '../../utils/ApiError';

jest.mock('jsonwebtoken');
jest.mock('../../config/env', () => ({
  env: { JWT_SECRET: 'test-secret' },
}));

const mockNext = jest.fn() as jest.MockedFunction<NextFunction>;

function makeReq(authHeader?: string): Partial<Request> {
  return { headers: authHeader ? { authorization: authHeader } : {} };
}

beforeEach(() => mockNext.mockClear());

describe('requireAuth', () => {
  it('calls next with 401 when Authorization header is missing', () => {
    requireAuth(makeReq() as Request, {} as Response, mockNext);
    expect(mockNext).toHaveBeenCalledWith(expect.any(ApiError));
    const err = mockNext.mock.calls[0][0] as unknown as ApiError;
    expect(err.statusCode).toBe(401);
  });

  it('calls next with 401 when header does not start with Bearer', () => {
    requireAuth(makeReq('Token abc') as Request, {} as Response, mockNext);
    const err = mockNext.mock.calls[0][0] as unknown as ApiError;
    expect(err.statusCode).toBe(401);
  });

  it('sets req.user and calls next() with no args on valid token', () => {
    const payload = { id: '1', role: 'admin' as const };
    (jwt.verify as jest.Mock).mockReturnValue(payload);

    const req = makeReq('Bearer validtoken') as Request;
    requireAuth(req, {} as Response, mockNext);

    expect(req.user).toEqual(payload);
    expect(mockNext).toHaveBeenCalledWith();
  });

  it('calls next with 401 when jwt.verify throws', () => {
    (jwt.verify as jest.Mock).mockImplementation(() => { throw new Error('expired'); });

    requireAuth(makeReq('Bearer badtoken') as Request, {} as Response, mockNext);
    const err = mockNext.mock.calls[0][0] as unknown as ApiError;
    expect(err.statusCode).toBe(401);
  });
});
