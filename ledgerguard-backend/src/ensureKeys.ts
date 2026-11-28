import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const privateKeyPath = path.join(__dirname, '../private.pem');
const publicKeyPath = path.join(__dirname, '../public.pem');

export const ensureKeys = () => {
  if (fs.existsSync(privateKeyPath) && fs.existsSync(publicKeyPath)) {
    console.log('RSA keys found.');
    return;
  }

  console.log('RSA keys not found. Generating new ones...');
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  fs.writeFileSync(privateKeyPath, privateKey);
  fs.writeFileSync(publicKeyPath, publicKey);
  console.log('RSA keys generated successfully!');
};