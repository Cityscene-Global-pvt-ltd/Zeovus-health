import './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

import { config } from './config/env.js';
import { testDatabaseConnection } from './config/prisma.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { seoMiddleware } from './middleware/seoMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
app.set('trust proxy', 1);

// Observability: sanitized request duration log for API and error responses
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api') || res.statusCode >= 400 || duration > 1000) {
      console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    }
  });
  next();
});

// Security headers (kept compatible with OAI-SearchBot and standard search crawlers)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = new Set([
  config.frontendUrl,
  config.siteBaseUrl,
  'https://www.zeovushealth.com',
  'http://localhost:3001',
  'http://localhost:5001',
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Health & Readiness endpoints
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Zeovus Health API',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health/db', async (_req, res) => {
  try {
    await testDatabaseConnection(3000);
    return res.status(200).json({
      status: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      status: 'disconnected',
      message: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Rate limiting on auth and enquiry mutations only (never blocking GET crawlers like OAI-SearchBot)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many sign-in attempts. Please wait 15 minutes.' },
});

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many enquiry submissions. Please try again shortly.' },
});

app.use('/api/auth/login', authLimiter);
app.use('/api/enquiries', enquiryLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api', enquiryRoutes);
app.use('/api/admin', adminRoutes);

// Static files: uploads/media (enquiry attachments remain protected behind admin auth!)
const mediaUploadsDir = path.join(config.uploadsDir, 'media');
fs.mkdirSync(mediaUploadsDir, { recursive: true });
app.use('/uploads/media', express.static(mediaUploadsDir, { maxAge: '7d' }));

const distDir = path.join(config.rootDir, 'dist');
const publicDir = path.join(config.rootDir, 'public');

if (fs.existsSync(distDir)) {
  app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '30d' }));
}
if (fs.existsSync(publicDir)) {
  app.use('/assets', express.static(path.join(publicDir, 'assets'), { maxAge: '30d' }));
}

// SSR / SEO Middleware for all public & admin HTML routes, robots.txt, sitemap.xml, and 404
app.use(seoMiddleware);

// Central error handler
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Zeovus Health server listening on http://localhost:${config.port}`);
});
