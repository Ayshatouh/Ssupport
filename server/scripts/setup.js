import mysql from 'mysql2/promise';
import { config, sequelize } from '../src/models/index.js';
import { seedDatabase } from './seed.js';

async function setup() {
  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.pass,
  });
  const safeName = config.db.name.replace(/[^a-zA-Z0-9_]/g, '');
  if (!safeName) throw new Error('DB_NAME is invalid.');
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${safeName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await connection.end();

  await sequelize.authenticate();
  await sequelize.sync();
  await seedDatabase();
  console.log(`Database "${safeName}" is ready.`);
  await sequelize.close();
}

setup().catch((error) => {
  console.error('Database setup failed:', error.message);
  process.exit(1);
});
