import { DataTypes, Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parsedPort = Number(process.env.PORT);

export const config = {
  port: Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  siteUrl: (process.env.SITE_URL || 'http://localhost:5173').replace(/\/$/, ''),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || 'shekarau_2027',
    user: process.env.DB_USER || 'root',
    pass: process.env.DB_PASS || '',
  },
  jwtSecret: process.env.JWT_SECRET || '',
  admin: {
    name: process.env.ADMIN_NAME || 'Campaign Administrator',
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    username: (process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || 'admin').split('@')[0].toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
  },
  uploadsDir: path.resolve(__dirname, '../../uploads'),
};

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET is missing. Copy server/.env.example to server/.env and set a secret.');
}

export const sequelize = new Sequelize(config.db.name, config.db.user, config.db.pass, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: false,
  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },
  dialectOptions: {
    charset: 'utf8mb4',
  },
});

export const Admin = sequelize.define(
  'Admin',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    username: { type: DataTypes.STRING(80), allowNull: true, unique: true },
    email: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: 'admins' },
);

export const Slide = sequelize.define(
  'Slide',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(160), allowNull: false },
    caption: { type: DataTypes.TEXT, allowNull: true },
    imageUrl: { type: DataTypes.STRING(500), allowNull: false },
    imageAlt: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'slides' },
);

export const InfoBlock = sequelize.define(
  'InfoBlock',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    heading: { type: DataTypes.STRING(160), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    isPlaceholder: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'info_blocks' },
);

export const Setting = sequelize.define(
  'Setting',
  {
    key: { type: DataTypes.STRING(100), primaryKey: true },
    value: { type: DataTypes.TEXT('long'), allowNull: false },
    group: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'general' },
  },
  { tableName: 'settings', timestamps: true },
);

export const Comment = sequelize.define(
  'Comment',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(80), allowNull: false },
    whatsappNumber: { type: DataTypes.STRING(30), allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'approved' },
  },
  {
    tableName: 'comments',
    indexes: [{ fields: ['status', 'createdAt'] }],
  },
);

export async function connectDatabase() {
  await sequelize.authenticate();
}
