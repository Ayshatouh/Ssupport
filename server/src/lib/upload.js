import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import sharp from 'sharp';
import { config } from '../models/index.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_FORMAT = new Set(['jpeg', 'png', 'webp']);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 20, fields: 40 },
  fileFilter(req, file, cb) {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG and WebP images are allowed.'));
    }
    cb(null, true);
  },
});

export async function saveImage(file, { folder = 'uploads', width = 2000, minWidth = 300 } = {}) {
  let meta;
  try {
    meta = await sharp(file.buffer).metadata();
  } catch {
    throw new Error('The uploaded file is not a valid image.');
  }
  if (!ALLOWED_FORMAT.has(meta.format)) {
    throw new Error('Only JPG, PNG and WebP images are allowed.');
  }
  if (!meta.width || !meta.height) {
    throw new Error('The image dimensions could not be read.');
  }
  if (meta.width < minWidth) {
    throw new Error(`Image is too small. Use an image at least ${minWidth}px wide.`);
  }

  const safeFolder = folder.replace(/[^a-z0-9-]/gi, '');
  const dir = path.join(config.uploadsDir, safeFolder);
  await fs.mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webp`;
  const destination = path.join(dir, filename);

  await sharp(file.buffer)
    .rotate()
    .resize({ width, withoutEnlargement: true, fit: 'inside' })
    .webp({ quality: 84, effort: 4 })
    .toFile(destination);

  return `/uploads/${safeFolder}/${filename}`;
}

export async function removeUpload(url) {
  if (
    !url ||
    typeof url !== 'string' ||
    !url.startsWith('/uploads/') ||
    url.startsWith('/uploads/seed/') ||
    url.includes('..')
  ) {
    return;
  }
  const fullPath = path.join(config.uploadsDir, url.replace('/uploads/', ''));
  if (!fullPath.startsWith(config.uploadsDir)) return;
  try {
    await fs.unlink(fullPath);
  } catch {
    // File may already be absent; database removal still succeeds.
  }
}

export function boolFromBody(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  return ['1', 'true', 'on', 'yes'].includes(String(value).toLowerCase());
}
