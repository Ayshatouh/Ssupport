# Malam Ibrahim Shekarau — Kano Central 2027

Campaign support website and administrative dashboard for **Malam Ibrahim Shekarau**, Senatorial Candidate for **Kano Central Senatorial District** in the **2027** election, under the **All Progressives Congress (APC)**.

**COURTESY OF GAPOPA CLASS 1985.**

## What the site contains

The public website follows the approved homepage sketch:

- **Header:** candidate photograph on the left, candidate name and “For Senate” in the centre, and the APC logo on the right.
- **Hero:** sliding posters on the left (about 70%) and a “Why vote for Malam Shekarau” panel on the right (about 30%) with the “My Candidature” label.
- **Vote banner:** “Vote For Malam Ibrahim Shekarau (Sardauan Kano) As Senator, Kano Central, 2027”.
- **Supporters:** a call to register on [TSASports](https://tsasports.org/) for upcoming benefits.
- **Comments:** supporters can post a comment with their name, message and an optional WhatsApp number. Comments appear only after an admin approves them.
- **Footer:** the GAPOPA CLASS 1985 credit.

The About, Biography, Gallery, News, Events and Contact pages were removed. The public site has one homepage and a 404 page. The footer credit and “My Candidature” text can be edited in the dashboard.

## Admin dashboard

- **Dashboard:** live counts for sliding posters, comments and active campaign panel blocks.
- **Sliding posters:** upload, replace, caption, reorder, hide or delete posters in the homepage slideshow. Landscape JPG, PNG or WebP images, at least 1200px wide, work best.
- **Campaign panel:** manage the numbered points under “My Candidature” in the “Why vote for Malam Shekarau” panel.
- **Header & branding:** upload the candidate photograph and approved party logo, and edit the candidate name, traditional title, party names and election year.
- **Comments:** show or hide the whole comment section on the website, approve or hide each comment, and delete comments. New comments start hidden. The WhatsApp number is shown only to the admin and is never returned by the public comments API.
- **Website settings:** browser title, search description, footer credit and administrator password.

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Lucide icons, Fontsource (Playfair Display + Inter).
- **Backend:** Node.js, Express, Sequelize, MySQL, Zod validation, JWT in an httpOnly cookie, bcrypt, Helmet, rate limiting, Multer + Sharp.
- **Database:** MySQL 8 (`shekarau_2027` by default).

## Project structure

```
client/                  React + Vite application
  src/components/        Public shared UI (header, footer, sliding posters, campaign panel, comments)
  src/components/admin/  Admin shell and shared admin controls
  src/pages/             Home and 404 pages
  src/pages/admin/       Dashboard pages (posters, campaign panel, header, comments, settings)
server/                  Express API
  src/models/            Sequelize models and configuration
  src/routes/            Public, auth and admin routes
  src/lib/               Defaults, settings, uploads, auth and error helpers
  scripts/               Database setup and seed
  uploads/seed/          Bundled placeholder images and poster studies
  uploads/<other>/       Runtime uploads (not committed)
```

## Local setup

Requirements: Node.js 20.19+ and a running MySQL 8 server.

```bash
npm run install:all
cp server/.env.example server/.env
# Edit server/.env: set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD and MySQL credentials.
npm run db:setup
npm run dev
```

- Public website: `http://127.0.0.1:5173`
- API: `http://127.0.0.1:5000`
- Admin sign-in: `http://127.0.0.1:5173/admin/login`

Use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values from `server/.env` for the first sign-in. The administrator account is created only when it does not already exist. Change the password from **Website settings → Account security** after signing in. If the database already has an administrator and you have lost the password, update the bcrypt hash directly in the `admins` table or reset it through a one-off script.

`npm run db:setup` is idempotent: it creates the database and tables, adds missing default settings, and seeds the campaign panel and posters only when those tables are empty. It does not overwrite content edited in the dashboard.

**Updating an older database:** the comments feature needs the new `comments` table. Restart the API or run `npm run db:setup` once. Sequelize creates missing tables without dropping existing data. Old tables and endpoints for the removed pages are no longer used by the app and can be dropped separately after a backup if required.

## Production

```bash
npm run build
NODE_ENV=production npm start
```

In production, Express serves `client/dist` and the API from one process on `127.0.0.1:$PORT`. Put a TLS-terminating reverse proxy (Nginx, Caddy, a platform router) in front of it.

Environment variables are in `server/.env.example`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API/app port. Values that are not a positive integer fall back to `5000`. |
| `NODE_ENV` | Set to `production` for deployment (secure cookies, CSP, combined request logs). |
| `CLIENT_ORIGIN` | Public website origin, used for CORS. |
| `SITE_URL` | Public base URL used in `sitemap.xml` and `robots.txt`. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` | MySQL connection. |
| `JWT_SECRET` | Long random string used to sign admin sessions. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First-run administrator account (password at least 10 characters). |

Deployment checklist:

1. Set every value in `server/.env`; never commit it. `server/.env` is git-ignored.
2. Use HTTPS so the auth cookie is sent with `Secure`.
3. Run `npm run db:setup` once against the production database.
4. Keep `server/uploads/` on persistent storage and include it in backups. Runtime uploads are stored as files; only their paths live in MySQL.
5. Update `SITE_URL` and `CLIENT_ORIGIN` to the live domain before launch.
6. Upload approved photographs, posters and the party logo, and replace placeholder text in the campaign panel.

## Content and placeholder policy

No political achievements, dates, offices, endorsements, qualifications or promises have been invented.

- Panel copy is marked as placeholder until the campaign team supplies verified details. Clear the placeholder label in **Campaign panel** only after the copy is confirmed.
- The bundled images are neutral generated scenes, custom poster studies and a placeholder photograph. Replace them through the dashboard with approved campaign material.
- The APC mark shown when no logo is uploaded is a typographic colour reference, not a reproduction of the official party logo. Upload the approved logo in **Header & branding**.
- Do not write unverified claims about TSASports benefits. The site only links to the registration address supplied by the campaign.

## Comments and moderation

- Public form fields: name (required), message (required) and WhatsApp number (optional). A hidden anti-spam field is included.
- New comments are stored with status `hidden`. They appear on the homepage only after an admin approves them.
- **Comments → Comment section visibility** hides the whole section from the public homepage. While hidden, the public comments API returns no comments and rejects new submissions.
- The public comments API returns only approved comments and never includes the WhatsApp number. The admin list shows all comments and the WhatsApp number when supplied.
- Comment submissions are limited to 8 per 15 minutes per connection. Input is validated on the client and the server, and rendered as plain text.

## Uploads and security

- Accepted uploads: JPG, PNG and WebP, up to 12 MB each. Files are checked with Sharp, resized and converted to WebP, then stored under `server/uploads/`. SVG uploads are not accepted.
- Admin APIs require a valid signed cookie; all admin routes are protected server-side, not only in the React router.
- Replaced and deleted uploaded files are removed from disk. Seeded files under `server/uploads/seed/` are never deleted by the application.
- Login and comment endpoints are rate-limited. Comment submissions include a hidden honeypot field and server-side validation.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts API (`:5000`) and Vite (`:5173`) together. |
| `npm run db:setup` | Creates database/tables and seeds missing defaults. |
| `npm run build` | Builds the production frontend. |
| `npm start` | Starts the production server (serves built frontend + API). |
| `npm run db:seed --prefix server` | Runs the seed against an existing schema without dropping data. |

## SEO and accessibility

- Page title, description, canonical URL and Open Graph/Twitter metadata.
- `sitemap.xml` lists the homepage; `robots.txt` disallows `/admin`.
- Semantic landmarks, skip link, labelled forms with error messages, focus styles, reduced-motion support and keyboard controls for the poster slider.
- Uploaded images are converted to WebP and below-the-fold images lazy-load.
# Ssupport
