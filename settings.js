const fs = require('node:fs');
const DEFAULTS = { color: 'Đen', size: 0.7, flower: true, sound: false };
const COLORS = { 'Đen': ['#0f0d0e', '#ffffff'], 'Xám': ['#9aa3ac', '#ffffff'], 'Cam': ['#f6ae5e', '#ffffff'], 'Trắng': ['#fffdf8', '#26282a'] };
const SIZES = { 'Nhỏ': 0.5, 'Vừa': 0.7, 'Lớn': 1, 'Rất lớn': 1.4 };

function clean(raw) {
  const s = { ...DEFAULTS };
  if (raw && Object.hasOwn(COLORS, raw.color)) s.color = raw.color;
  if (raw && Object.values(SIZES).includes(raw.size)) s.size = raw.size;
  for (const k of ['flower', 'sound']) if (raw && typeof raw[k] === 'boolean') s[k] = raw[k];
  return s;
}
function load(file) { try { return clean(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { return { ...DEFAULTS }; } }
function save(file, s) { fs.writeFileSync(file, JSON.stringify(s, null, 2)); }
module.exports = { DEFAULTS, COLORS, SIZES, clean, load, save };
