import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { Slide, InfoBlock, Comment } from '../models/index.js';
import { getSettingsObject, getSetting } from '../lib/settings.js';
import { asyncHandler, parseWith, HttpError } from '../lib/http.js';

const router = Router();

const commentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many comments were sent from this connection. Please try again later.' },
});

const commentSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80, 'Name must be 80 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(2, 'Please write a comment.')
    .max(1000, 'Comment must be 1,000 characters or fewer.'),
  whatsappNumber: z.string().trim().max(30, 'WhatsApp number must be 30 characters or fewer.').optional().default(''),
  website: z.string().max(200).optional(),
});

function validWhatsapp(value) {
  if (!value) return true;
  if (!/^\+?[0-9()\-\s]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

router.get(
  '/site',
  asyncHandler(async (req, res) => {
    const settings = await getSettingsObject();
    res.json({ data: settings });
  }),
);

router.get(
  '/campaign-info',
  asyncHandler(async (req, res) => {
    const blocks = await InfoBlock.findAll({
      where: { isActive: true, isPlaceholder: false },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    });
    res.json({ data: blocks });
  }),
);

router.get(
  '/slides',
  asyncHandler(async (req, res) => {
    const slides = await Slide.findAll({
      where: { isActive: true },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    });
    res.json({ data: slides });
  }),
);

router.get(
  '/comments',
  asyncHandler(async (req, res) => {
    const enabled = Boolean(await getSetting('commentsSectionVisible'));
    if (!enabled) {
      return res.json({ data: [], meta: { enabled: false } });
    }
    const comments = await Comment.findAll({
      where: { status: 'approved' },
      attributes: ['id', 'name', 'message', 'createdAt'],
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: 100,
    });
    res.json({ data: comments, meta: { enabled: true } });
  }),
);

router.post(
  '/comments',
  commentLimiter,
  asyncHandler(async (req, res) => {
    const enabled = Boolean(await getSetting('commentsSectionVisible'));
    if (!enabled) throw new HttpError(403, 'The comment section is closed.');

    const data = parseWith(commentSchema, req.body || {});
    // Honeypot field: pretend success without storing spam.
    if (data.website && data.website.trim()) {
      return res.status(201).json({ data: { received: true } });
    }
    if (!validWhatsapp(data.whatsappNumber)) {
      const message = 'Enter a valid WhatsApp number, or leave this field empty.';
      throw new HttpError(400, message, { whatsappNumber: message });
    }

    const row = await Comment.create({
      name: data.name,
      message: data.message,
      whatsappNumber: data.whatsappNumber || null,
      status: 'approved',
    });
    res.status(201).json({
      data: {
        id: row.id,
        name: row.name,
        message: row.message,
        createdAt: row.createdAt,
      },
    });
  }),
);

export default router;
