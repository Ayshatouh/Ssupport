import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { sequelize, Admin, Slide, InfoBlock, Comment } from '../models/index.js';
import { requireAdmin } from '../lib/auth.js';
import { imageUpload, saveImage, removeUpload, boolFromBody } from '../lib/upload.js';
import { getSettingsObject, setSetting } from '../lib/settings.js';
import { DEFAULT_SETTINGS } from '../lib/defaults.js';
import { asyncHandler, parseWith, HttpError } from '../lib/http.js';

const router = Router();
router.use(requireAdmin);

async function nextSortOrder(Model) {
  const max = await Model.max('sortOrder');
  return (Number.isFinite(max) ? max : 0) + 1;
}

const reorderSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(300),
});

/* ---------------------------------- Stats --------------------------------- */

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const [slides, activeSlides, infoBlocks, totalComments, hiddenComments, approvedComments] = await Promise.all([
      Slide.count(),
      Slide.count({ where: { isActive: true } }),
      InfoBlock.count({ where: { isActive: true } }),
      Comment.count(),
      Comment.count({ where: { status: 'hidden' } }),
      Comment.count({ where: { status: 'approved' } }),
    ]);

    res.json({
      data: {
        slides,
        activeSlides,
        infoBlocks,
        totalComments,
        hiddenComments,
        approvedComments,
      },
    });
  }),
);

/* --------------------------------- Slides --------------------------------- */

const slideSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(160),
  caption: z.string().trim().max(800, 'Caption must be 800 characters or fewer.').optional().default(''),
  imageAlt: z.string().trim().max(255, 'Alt text must be 255 characters or fewer.').optional().default(''),
});

router.get(
  '/slides',
  asyncHandler(async (req, res) => {
    res.json({
      data: await Slide.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
    });
  }),
);

router.put(
  '/slides/reorder',
  asyncHandler(async (req, res) => {
    const { ids } = parseWith(reorderSchema, req.body || {});
    const existing = await Slide.findAll({ attributes: ['id'], order: [['sortOrder', 'ASC']] });
    const allIds = existing.map((row) => row.id);
    const validSet = new Set(allIds);
    if (!ids.every((id) => validSet.has(id))) throw new HttpError(400, 'Unknown slide in reorder request.');
    const combined = [...new Set([...ids, ...allIds.filter((id) => !ids.includes(id))])];
    await sequelize.transaction(async (transaction) => {
      for (let i = 0; i < combined.length; i += 1) {
        await Slide.update({ sortOrder: i + 1 }, { where: { id: combined[i] }, transaction });
      }
    });
    res.json({
      data: await Slide.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
    });
  }),
);

router.post(
  '/slides',
  imageUpload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Choose an image for the slide.');
    const data = parseWith(slideSchema, req.body || {});
    const imageUrl = await saveImage(req.file, { folder: 'slides', width: 2200 });
    try {
      const slide = await Slide.create({
        ...data,
        imageUrl,
        isActive: boolFromBody(req.body.isActive, true),
        sortOrder: await nextSortOrder(Slide),
      });
      res.status(201).json({ data: slide });
    } catch (error) {
      await removeUpload(imageUrl);
      throw error;
    }
  }),
);

router.put(
  '/slides/:id',
  imageUpload.single('image'),
  asyncHandler(async (req, res) => {
    const slide = await Slide.findByPk(req.params.id);
    if (!slide) throw new HttpError(404, 'Slide not found.');
    const data = parseWith(slideSchema, req.body || {});
    const previousImageUrl = slide.imageUrl;
    let imageUrl = previousImageUrl;
    if (req.file) imageUrl = await saveImage(req.file, { folder: 'slides', width: 2200 });
    try {
      await slide.update({
        ...data,
        imageUrl,
        isActive: boolFromBody(req.body.isActive, slide.isActive),
      });
    } catch (error) {
      if (imageUrl !== previousImageUrl) await removeUpload(imageUrl);
      throw error;
    }
    if (imageUrl !== previousImageUrl) await removeUpload(previousImageUrl);
    res.json({ data: slide });
  }),
);

router.patch(
  '/slides/:id/status',
  asyncHandler(async (req, res) => {
    const slide = await Slide.findByPk(req.params.id);
    if (!slide) throw new HttpError(404, 'Slide not found.');
    await slide.update({ isActive: boolFromBody(req.body.isActive, !slide.isActive) });
    res.json({ data: slide });
  }),
);

router.delete(
  '/slides/:id',
  asyncHandler(async (req, res) => {
    const slide = await Slide.findByPk(req.params.id);
    if (!slide) throw new HttpError(404, 'Slide not found.');
    const { imageUrl } = slide;
    await slide.destroy();
    await removeUpload(imageUrl);
    res.json({ data: { deleted: true } });
  }),
);

/* ------------------------------- Info blocks ------------------------------ */

const infoSchema = z.object({
  heading: z.string().trim().min(2, 'Heading must be at least 2 characters.').max(160),
  description: z.string().trim().min(2, 'Description must be at least 2 characters.').max(800),
});

router.get(
  '/info-blocks',
  asyncHandler(async (req, res) => {
    res.json({
      data: await InfoBlock.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
    });
  }),
);

router.put(
  '/info-blocks/reorder',
  asyncHandler(async (req, res) => {
    const { ids } = parseWith(reorderSchema, req.body || {});
    const existing = await InfoBlock.findAll({ attributes: ['id'], order: [['sortOrder', 'ASC']] });
    const allIds = existing.map((row) => row.id);
    const validSet = new Set(allIds);
    if (!ids.every((id) => validSet.has(id))) throw new HttpError(400, 'Unknown information block in reorder request.');
    const combined = [...new Set([...ids, ...allIds.filter((id) => !ids.includes(id))])];
    await sequelize.transaction(async (transaction) => {
      for (let i = 0; i < combined.length; i += 1) {
        await InfoBlock.update({ sortOrder: i + 1 }, { where: { id: combined[i] }, transaction });
      }
    });
    res.json({
      data: await InfoBlock.findAll({
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      }),
    });
  }),
);

router.post(
  '/info-blocks',
  asyncHandler(async (req, res) => {
    const data = parseWith(infoSchema, req.body || {});
    const block = await InfoBlock.create({
      ...data,
      isPlaceholder: boolFromBody(req.body.isPlaceholder, false),
      isActive: boolFromBody(req.body.isActive, true),
      sortOrder: await nextSortOrder(InfoBlock),
    });
    res.status(201).json({ data: block });
  }),
);

router.put(
  '/info-blocks/:id',
  asyncHandler(async (req, res) => {
    const block = await InfoBlock.findByPk(req.params.id);
    if (!block) throw new HttpError(404, 'Information block not found.');
    const data = parseWith(infoSchema, req.body || {});
    await block.update({
      ...data,
      isPlaceholder: boolFromBody(req.body.isPlaceholder, block.isPlaceholder),
      isActive: boolFromBody(req.body.isActive, block.isActive),
    });
    res.json({ data: block });
  }),
);

router.patch(
  '/info-blocks/:id/status',
  asyncHandler(async (req, res) => {
    const block = await InfoBlock.findByPk(req.params.id);
    if (!block) throw new HttpError(404, 'Information block not found.');
    await block.update({ isActive: boolFromBody(req.body.isActive, !block.isActive) });
    res.json({ data: block });
  }),
);

router.delete(
  '/info-blocks/:id',
  asyncHandler(async (req, res) => {
    const block = await InfoBlock.findByPk(req.params.id);
    if (!block) throw new HttpError(404, 'Information block not found.');
    await block.destroy();
    res.json({ data: { deleted: true } });
  }),
);

/* -------------------------------- Comments -------------------------------- */

router.get(
  '/comments',
  asyncHandler(async (req, res) => {
    res.json({
      data: await Comment.findAll({
        order: [
          ['createdAt', 'DESC'],
          ['id', 'DESC'],
        ],
      }),
    });
  }),
);

const commentStatusSchema = z.object({
  status: z.enum(['approved', 'hidden'], {
    errorMap: () => ({ message: 'Choose approved or hidden.' }),
  }),
});

router.patch(
  '/comments/:id',
  asyncHandler(async (req, res) => {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) throw new HttpError(404, 'Comment not found.');
    const { status } = parseWith(commentStatusSchema, req.body || {});
    await comment.update({ status });
    res.json({ data: comment });
  }),
);

router.delete(
  '/comments/:id',
  asyncHandler(async (req, res) => {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) throw new HttpError(404, 'Comment not found.');
    await comment.destroy();
    res.json({ data: { deleted: true } });
  }),
);

/* -------------------------------- Settings -------------------------------- */

const SETTING_RULES = {
  candidateName: { max: 120, required: true },
  traditionalTitle: { max: 120, required: true },
  electionYear: { max: 4, required: true, pattern: /^\d{4}$/ },
  party: { max: 140, required: true },
  partyShort: { max: 12, required: true },
  siteTitle: { max: 160, required: true },
  siteDescription: { max: 320, required: true },
  portraitUrl: { max: 500 },
  portraitAlt: { max: 255 },
  logoUrl: { max: 500 },
};

function validateSettingValue(key, value) {
  if (key === 'footerCredit') {
    throw new HttpError(400, 'The footer credit is fixed and cannot be changed.');
  }
  if (key === 'commentsSectionVisible') {
    if (typeof value !== 'boolean') throw new HttpError(400, 'commentsSectionVisible must be true or false.');
    return value;
  }
  const rule = SETTING_RULES[key];
  if (!rule) throw new HttpError(400, `Unknown setting: ${key}`);
  if (typeof value !== 'string') throw new HttpError(400, `${key} must be text.`);
  const trimmed = value.trim();
  if (rule.required && !trimmed) throw new HttpError(400, `${key} is required.`);
  if (trimmed.length > rule.max) throw new HttpError(400, `${key} must be ${rule.max} characters or fewer.`);
  if (rule.pattern && !rule.pattern.test(trimmed)) {
    throw new HttpError(400, key === 'electionYear' ? 'Election year must be a four-digit year.' : 'Enter a valid value.');
  }
  return trimmed;
}

router.get(
  '/settings',
  asyncHandler(async (req, res) => {
    res.json({ data: await getSettingsObject() });
  }),
);

router.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const allowed = new Set(Object.keys(DEFAULT_SETTINGS));
    const keys = Object.keys(payload);
    if (!keys.length) throw new HttpError(400, 'No settings were provided.');
    for (const key of keys) {
      if (!allowed.has(key)) throw new HttpError(400, `Unknown setting: ${key}`);
    }
    const clean = {};
    for (const key of keys) clean[key] = validateSettingValue(key, payload[key]);
    const before = await getSettingsObject();
    for (const key of keys) await setSetting(key, clean[key]);
    for (const key of ['portraitUrl', 'logoUrl']) {
      if (keys.includes(key) && before[key] && before[key] !== clean[key]) {
        await removeUpload(before[key]);
      }
    }
    res.json({ data: await getSettingsObject() });
  }),
);

const uploadSettingSchema = z.object({
  key: z.enum(['portraitUrl', 'logoUrl']),
});

router.post(
  '/settings/upload',
  imageUpload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Choose an image to upload.');
    const { key } = parseWith(uploadSettingSchema, req.body || {});
    const before = await getSettingsObject();
    const previous = before[key];
    const isLogo = key === 'logoUrl';
    const url = await saveImage(req.file, {
      folder: 'branding',
      width: isLogo ? 600 : 1600,
      minWidth: isLogo ? 96 : 300,
    });
    await setSetting(key, url);
    if (key === 'portraitUrl' && (!before.portraitAlt || /placeholder/i.test(before.portraitAlt))) {
      await setSetting('portraitAlt', `Photograph of ${before.candidateName}`);
    }
    await removeUpload(previous);
    res.json({ data: { key, url } });
  }),
);

/* --------------------------------- Account -------------------------------- */

router.put(
  '/account/password',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      currentPassword: z.string().min(1, 'Enter your current password.'),
      newPassword: z
        .string()
        .min(10, 'New password must be at least 10 characters.')
        .max(200)
        .regex(/[A-Z]/, 'New password must include an uppercase letter.')
        .regex(/[a-z]/, 'New password must include a lowercase letter.')
        .regex(/[0-9]/, 'New password must include a number.'),
    });
    const data = parseWith(schema, req.body || {});
    const admin = await Admin.findByPk(req.admin.id);
    const valid = admin ? await bcrypt.compare(data.currentPassword, admin.passwordHash) : false;
    if (!valid) throw new HttpError(400, 'The current password is incorrect.');
    await admin.update({ passwordHash: await bcrypt.hash(data.newPassword, 12) });
    res.json({ data: { updated: true } });
  }),
);

export default router;
