import { ensureKeys } from './ensureKeys';

// Sabse pehle keys generate kar (agar nahi hain toh)
ensureKeys();

import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

import connectDB from './config/db';
import { connectRedis } from './config/redis';
import authRoutes from './routes/authRoutes';
import tenantRoutes from './routes/tenantRoutes';
import billingRoutes from './routes/billingRoutes';
import adminRoutes from './routes/adminRoutes';

dotenv.config();

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

app.set('io', io);

// Lazy load public key (function ke andar)
const getPublicKey = (): string => {
  return fs.readFileSync(path.join(__dirname, '../public.pem'), 'utf8');
};

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  try {
    const decoded = jwt.verify(token, getPublicKey(), { algorithms: ['RS256'] }) as jwt.JwtPayload;
    if (typeof decoded.tenantId !== 'string') {
      return next(new Error('Authentication error'));
    }
    socket.data.tenantId = decoded.tenantId;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  const tenantId = socket.data.tenantId;
  if (tenantId) {
    socket.join(`tenant_${tenantId}`);
    console.log(`Socket connected for Tenant: ${tenantId}`);
  }
});

app.use(cors());

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { message: 'Too Many Requests at the Moment. Try After Sometimes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

app.use(express.json());
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/tenant', tenantRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'LedgerGuard API is running securely with WebSockets.' });
});

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await connectRedis();
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error: unknown) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();