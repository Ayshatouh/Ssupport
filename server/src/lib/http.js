import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function parseWith(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const first = result.error.issues[0];
    const details = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!details[key]) details[key] = issue.message;
    }
    throw new HttpError(400, first?.message || 'Please check the submitted information.', details);
  }
  return result.data;
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'The request body is not valid JSON.' });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.issues[0]?.message || 'Invalid information.' });
  }
  if (err?.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: 'Each image must be 12 MB or smaller.',
      LIMIT_FILE_COUNT: 'You can upload up to 20 images at one time.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field in upload.',
    };
    return res.status(400).json({ error: messages[err.code] || 'Image upload failed.' });
  }
  if (err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'That record already exists. Use a different title or slug.' });
  }
  if (err?.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: err.errors[0]?.message || 'Invalid information.' });
  }
  if (err?.name === 'SequelizeDatabaseError') {
    console.error('Database error:', err.message);
    return res.status(500).json({ error: 'The database could not complete this request.' });
  }
  if (err?.message && /image|upload/i.test(err.message) && !err.status) {
    return res.status(400).json({ error: err.message });
  }
  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
