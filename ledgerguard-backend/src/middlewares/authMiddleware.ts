import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

interface JwtPayload {
  id: string;
  tenantId: string;
  role?: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

const getPublicKey = (): string => {
  return fs.readFileSync(path.join(__dirname, '../../public.pem'), 'utf8');
};

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, getPublicKey(), { algorithms: ['RS256'] }) as JwtPayload;
      req.user = decoded;
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed or tampered' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};