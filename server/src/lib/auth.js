import jwt from 'jsonwebtoken';
import { config, Admin } from '../models/index.js';
import { asyncHandler, HttpError } from './http.js';

export const AUTH_COOKIE = 'shekarau_admin_token';

export function signToken(admin) {
  return jwt.sign({ sub: admin.id, username: admin.username, name: admin.name }, config.jwtSecret, {
    expiresIn: '12h',
    issuer: 'shekarau-2027',
  });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  };
}

export const requireAdmin = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.[AUTH_COOKIE];
  const header = req.headers.authorization;
  if (!token && header?.startsWith('Bearer ')) token = header.slice(7);
  if (!token) throw new HttpError(401, 'Please sign in to continue.');

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { issuer: 'shekarau-2027' });
  } catch {
    throw new HttpError(401, 'Your session has expired. Please sign in again.');
  }
  const admin = await Admin.findByPk(payload.sub, {
    attributes: ['id', 'name', 'username', 'email'],
  });
  if (!admin) throw new HttpError(401, 'This account is no longer active.');
  req.admin = admin;
  next();
});
