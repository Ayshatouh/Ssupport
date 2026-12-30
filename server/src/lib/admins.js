import { DataTypes } from 'sequelize';
import { Admin, sequelize } from '../models/index.js';

export async function ensureAdminUsernameColumn() {
  const queryInterface = sequelize.getQueryInterface();
  const table = await queryInterface.describeTable('admins');
  if (!table.username) {
    await queryInterface.addColumn('admins', 'username', {
      type: DataTypes.STRING(80),
      allowNull: true,
      unique: true,
    });
  }

  const admins = await Admin.findAll();
  for (const admin of admins) {
    if (admin.username) continue;
    const fromEmail = String(admin.email || '')
      .split('@')[0]
      .replace(/[^a-zA-Z0-9._-]/g, '')
      .toLowerCase();
    const username = fromEmail || `user${admin.id}`;
    await admin.update({ username });
  }
}
