import dotenv from 'dotenv';
dotenv.config(); // <-- Sabse pehle env load karna zaroori hai

import { ensureKeys } from './ensureKeys';
ensureKeys(); // Keys generate karo (agar nahi hain toh)

import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { getPublicKey } from './utils/keyManager';

import connectDB from './config/db';
import { connectRedis } from './config/redis';
import authRoutes from './routes/authRoutes';
import billingRoutes from './routes/billingRoutes';
import adminRoutes from './routes/adminRoutes';
import { errorHandler, notFound } from './middlewares/errorHandler'; // Make sure ye file exists

const app = express();
const httpServer = http.createServer(app);

// Trust proxy for rate limiter (Render/Vercel ke piche chalne ke liye zaroori hai)
app.set('trust proxy', 1);

// CORS Configuration (Wildcard hata kar specific URL daala)
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const corsOptions = {
  origin: [frontendUrl, 'http://localhost:5173'], // Dono allow karo local aur prod
  credentials: true,
};

const io = new Server(httpServer, {
  cors: corsOptions,
});

app.set('io', io);

const publicKey = getPublicKey();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  try {
    const decoded = jwt.verify(token, publicKey, { algorithms: ['RS256'] }) as jwt.JwtPayload;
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

// CORS apply karo Express par
app.use(cors(corsOptions));

// Rate Limiters
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5,
  message: { message: 'Too Many Requests at the Moment. Try After Sometimes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

// Register par bhi rate limit lagao (spam se bachne ke liye)
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Max 10 registrations per hour per IP
  message: { message: 'Too many accounts created from this IP, please try again after an hour' },
});

app.use(express.json());

// Apply limiters
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/register', registerLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'LedgerGuard API is running securely with WebSockets.' });
});

// Global Error Handling (Iske bina server crash ho sakta hai)
app.use(notFound);
app.use(errorHandler);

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