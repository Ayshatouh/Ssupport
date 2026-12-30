import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { Op } from 'sequelize';
import { Admin, config } from '../models/index.js';
import { AUTH_COOKIE, signToken, cookieOptions, requireAdmin } from '../lib/auth.js';
import { asyncHandler, parseWith, HttpError } from '../lib/http.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Too many sign-in attempts. Please wait a few minutes and try again.' },
});

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.').max(80),
  password: z.string().min(1, 'Enter your password.').max(200),
});

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const data = parseWith(loginSchema, req.body || {});
    const key = data.username.toLowerCase();
    const admin = await Admin.findOne({
      where: { [Op.or]: [{ username: key }, { email: key }] },
    });
    const genericError = new HttpError(401, 'The username or password is incorrect.');
    if (!admin) throw genericError;
    const valid = await bcrypt.compare(data.password, admin.passwordHash);
    if (!valid) throw genericError;

    await admin.update({ lastLoginAt: new Date() });
    const token = signToken(admin);
    res.cookie(AUTH_COOKIE, token, cookieOptions());
    res.json({ data: { id: admin.id, name: admin.name, username: admin.username, email: admin.email } });
  }),
);

router.post('/logout', (req, res) => {
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ data: { signedOut: true } });
});

// Quiet session check for the browser: returns null instead of a 401 when signed out.
router.get(
  '/session',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[AUTH_COOKIE];
    if (!token) return res.json({ data: null });
    try {
      const payload = jwt.verify(token, config.jwtSecret, { issuer: 'shekarau-2027' });
      const admin = await Admin.findByPk(payload.sub, { attributes: ['id', 'name', 'username', 'email'] });
      return res.json({ data: admin || null });
    } catch {
      return res.json({ data: null });
    }
  }),
);

router.get('/me', requireAdmin, (req, res) => {
  res.json({ data: req.admin });
});

export default router;
