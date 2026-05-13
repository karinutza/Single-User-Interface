// src/types/express.d.ts
import { Request } from "express";

// Aici îi spunem lui TypeScript cum arată datele din Token-ul nostru
export interface JwtPayload {
  id: number;
  role: string;
}

// Aici extindem interfața Request din Express ca să accepte proprietatea "user"
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}