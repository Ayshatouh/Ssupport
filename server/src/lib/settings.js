import { Setting } from '../models/index.js';
import { DEFAULT_SETTINGS, FOOTER_CREDIT } from './defaults.js';

const BOOLEAN_KEYS = new Set(['commentsSectionVisible', 'supportersCountVisible', 'supportersCountManual']);
const INTEGER_KEYS = new Set(['supportersCount']);

function decode(key, raw) {
  if (key === 'footerCredit') return FOOTER_CREDIT;
  if (raw === undefined || raw === null) return DEFAULT_SETTINGS[key];
  if (BOOLEAN_KEYS.has(key)) {
    if (raw === true || raw === 'true' || raw === '1') return true;
    if (raw === false || raw === 'false' || raw === '0') return false;
    return DEFAULT_SETTINGS[key];
  }
  if (INTEGER_KEYS.has(key)) {
    const parsed = Number.parseInt(String(raw), 10);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : DEFAULT_SETTINGS[key];
  }
  return raw;
}

export async function getSettingsObject() {
  const rows = await Setting.findAll();
  const stored = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const result = Object.keys(DEFAULT_SETTINGS).reduce((acc, key) => {
    acc[key] = decode(key, stored[key]);
    return acc;
  }, {});
  result.footerCredit = FOOTER_CREDIT;
  return result;
}

export async function getSetting(key) {
  if (key === 'footerCredit') return FOOTER_CREDIT;
  const row = await Setting.findByPk(key);
  return decode(key, row?.value);
}

export async function setSetting(key, value) {
  const stored = typeof value === 'boolean' || typeof value === 'number' ? String(value) : String(value ?? '');
  await Setting.upsert({ key, value: stored, group: 'general' });
  return decode(key, stored);
}
