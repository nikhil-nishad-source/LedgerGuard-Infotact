import fs from 'fs';
import path from 'path';

/**
 * Reads the private key from environment variable (production)
 * or falls back to file (local development).
 */
export const getPrivateKey = (): string => {
  // 1. Check environment variable first (production)
  if (process.env.JWT_PRIVATE_KEY) {
    // Render/Vercel mein \n as a literal string aata hai, use real newline banate hain
    return process.env.JWT_PRIVATE_KEY.replace(/\\n/g, '\n');
  }

  // 2. Fallback to file (local dev)
  const filePath = path.join(__dirname, '../../private.pem');
  if (fs.existsSync(filePath)) {
    return fs.readFileSync(filePath, 'utf8');
  }

  throw new Error('JWT_PRIVATE_KEY not found in env or file');
};

/**
 * Reads the public key from environment variable (production)
 * or falls back to file (local development).
 */
export const getPublicKey = (): string => {
  if (process.env.JWT_PUBLIC_KEY) {
    return process.env.JWT_PUBLIC_KEY.replace(/\\n/g, '\n');
  }

  const filePath = path.join(__dirname, '../../public.pem');
  if (fs.existsSync(filePath)) {
    return fs.readFileSync(filePath, 'utf8');
  }

  throw new Error('JWT_PUBLIC_KEY not found in env or file');
};