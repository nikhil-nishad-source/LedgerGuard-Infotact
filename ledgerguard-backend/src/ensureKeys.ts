import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const privateKeyPath = path.join(__dirname, '../private.pem');
const publicKeyPath = path.join(__dirname, '../public.pem');

export const ensureKeys = () => {
  // Agar production (env) mein keys hain, toh local files mat banao
  if (process.env.JWT_PRIVATE_KEY && process.env.JWT_PUBLIC_KEY) {
    console.log('✅ RSA keys loaded from environment variables (production mode).');
    return;
  }

  // Local development: file-based keys
  if (fs.existsSync(privateKeyPath) && fs.existsSync(publicKeyPath)) {
    console.log('✅ RSA keys found in local files.');
    return;
  }

  console.log('⚠️ RSA keys not found. Generating new ones for local development...');
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  fs.writeFileSync(privateKeyPath, privateKey);
  fs.writeFileSync(publicKeyPath, publicKey);
  console.log('✅ RSA keys generated successfully!');
};

// File ke end mein add kar
ensureKeys();