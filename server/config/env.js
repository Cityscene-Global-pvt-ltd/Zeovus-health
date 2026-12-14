import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(rootDir, '.env') });

export const config = {
  rootDir,
  port: parseInt(process.env.PORT || '5001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  siteBaseUrl: (process.env.SITE_BASE_URL || 'https://zeovushealth.com').replace(/\/+$/, ''),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
  jwtSecret: process.env.JWT_SECRET || 'dev_only_fallback_change_before_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  uploadsDir: path.resolve(rootDir, 'uploads'),
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || '',
  turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY || '',
};
