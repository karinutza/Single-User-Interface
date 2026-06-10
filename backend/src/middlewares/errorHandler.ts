import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { ApiError } from '../utils/ApiError';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  if (err instanceof MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Fișierul depășește limita de 1 MB.'
      : `Eroare la încărcarea fișierului: ${err.message}`;
    res.status(400).json({ error: message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}
