import bcrypt from 'bcryptjs';
import { pathToFileURL } from 'node:url';
import { config, sequelize, connectDatabase, Admin, Slide, InfoBlock, Setting } from '../src/models/index.js';
import { DEFAULT_SETTINGS, DEFAULT_INFO_BLOCKS, DEFAULT_SLIDES } from '../src/lib/defaults.js';
import { ensureAdminUsernameColumn } from '../src/lib/admins.js';

export async function seedDatabase() {
  // Admin account: created once from environment variables.
  const existingAdmin = await Admin.findOne({ where: { email: config.admin.email.toLowerCase() } });
  if (!existingAdmin) {
    if (!config.admin.password || config.admin.password.length < 10) {
      throw new Error('ADMIN_PASSWORD must be at least 10 characters in server/.env.');
    }
    await Admin.create({
      name: config.admin.name,
      username: config.admin.username,
      email: config.admin.email.toLowerCase(),
      passwordHash: await bcrypt.hash(config.admin.password, 12),
    });
    console.log(`Admin account created for ${config.admin.username}`);
  }

  // Settings: add missing defaults without overwriting values edited in the dashboard.
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const stored = typeof value === 'boolean' ? String(value) : String(value ?? '');
    await Setting.findOrCreate({ where: { key }, defaults: { key, value: stored, group: 'general' } });
  }

  const infoCount = await InfoBlock.count();
  const legacySingle = await InfoBlock.findOne({ where: { heading: 'For Kano Central' } });
  if (infoCount === 0 || (infoCount === 1 && legacySingle)) {
    if (legacySingle) await InfoBlock.destroy({ where: { id: legacySingle.id } });
    await InfoBlock.bulkCreate(
      DEFAULT_INFO_BLOCKS.map((item, index) => ({ ...item, sortOrder: index + 1, isActive: true })),
    );
  }
  if ((await Slide.count()) === 0) {
    await Slide.bulkCreate(DEFAULT_SLIDES);
  }
}

async function run() {
  await connectDatabase();
  await sequelize.sync();
  await ensureAdminUsernameColumn();
  await seedDatabase();
  console.log('Seed complete.');
  await sequelize.close();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((error) => {
    console.error('Seed failed:', error.message);
    process.exit(1);
  });
}
