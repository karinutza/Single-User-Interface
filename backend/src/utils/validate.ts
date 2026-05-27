import { ZodSchema, ZodError } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { ApiError } from './ApiError';

function formatErrors(error: ZodError): string {
  return error.issues.map(e => {
    const path = e.path.filter(p => typeof p !== 'symbol').join('.');
    return path ? `${path}: ${e.message}` : e.message;
  }).join('; ');
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(new ApiError(400, formatErrors(result.error)));
    req.body = result.data;
    next();
  };
}

export function validateParams<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) return next(new ApiError(400, formatErrors(result.error)));
    next();
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return next(new ApiError(400, formatErrors(result.error)));
    req.query = result.data as Record<string, string>;
    next();
  };
}
