import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { config } from '../config/env.js';
import { AppError } from './errorMiddleware.js';

const enquiryUploadsDir = path.join(config.uploadsDir, 'enquiries');
const mediaUploadsDir = path.join(config.uploadsDir, 'media');

fs.mkdirSync(enquiryUploadsDir, { recursive: true });
fs.mkdirSync(mediaUploadsDir, { recursive: true });

const ENQUIRY_EXTS = new Set(['.pdf', '.xls', '.xlsx', '.csv', '.doc', '.docx', '.png', '.jpg', '.jpeg']);
const ENQUIRY_MIMES = new Set([
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
]);

const MEDIA_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.mp4', '.webm']);
const MEDIA_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/webm']);

function makeSafeFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const id = crypto.randomBytes(12).toString('hex');
  return `${Date.now()}-${id}${ext}`;
}

export const enquiryUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, enquiryUploadsDir),
    filename: (_req, file, cb) => cb(null, makeSafeFilename(file.originalname)),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ENQUIRY_EXTS.has(ext) || !ENQUIRY_MIMES.has(file.mimetype)) {
      return cb(new AppError('Unsupported attachment format. Please upload PDF, Excel, CSV, Word, or image files.', 400));
    }
    return cb(null, true);
  },
});

export const mediaUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, mediaUploadsDir),
    filename: (_req, file, cb) => cb(null, makeSafeFilename(file.originalname)),
  }),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!MEDIA_EXTS.has(ext) || !MEDIA_MIMES.has(file.mimetype)) {
      return cb(new AppError('Unsupported media format. Allowed: PNG, JPG, WEBP, SVG, MP4, WEBM.', 400));
    }
    return cb(null, true);
  },
});
