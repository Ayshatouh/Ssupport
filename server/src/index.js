import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, sequelize, connectDatabase, Admin, Slide, InfoBlock, Comment } from './models/index.js';
import { ensureAdminUsernameColumn } from './lib/admins.js';
import { removePlaceholderCampaignPoints } from './lib/info-blocks.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './lib/http.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy:
      config.nodeEnv === 'production'
        ? {
            useDefaults: true,
            directives: {
              'img-src': ["'self'", 'data:', 'blob:'],
            },
          }
        : false,
  }),
);
app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
if (config.nodeEnv !== 'test') app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

// Uploaded and seeded images.
app.use(
  '/uploads',
  express.static(config.uploadsDir, {
    maxAge: '7d',
    etag: true,
    fallthrough: true,
  }),
);

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const base = config.siteUrl;
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `  <url><loc>${base}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
  ];
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
});

app.get('/api/health', (req, res) => {
  res.json({ data: { status: 'ok' } });
});

app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Serve the built React application in production.
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '1h', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      data: {
        name: 'Malam Ibrahim Shekarau — Kano Central 2027 API',
        frontend: config.clientOrigin,
      },
    });
  });
}

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use(errorHandler);

async function start() {
  await connectDatabase();
  await sequelize.sync();
  await ensureAdminUsernameColumn();
  await removePlaceholderCampaignPoints();
  app.listen(config.port, '127.0.0.1', () => {
    console.log(`API listening on http://127.0.0.1:${config.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});

export { app, Admin, Slide, InfoBlock, Comment };
