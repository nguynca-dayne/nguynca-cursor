const fs = require('node:fs');
const { dotCursor, bubbleCursor } = require('./cursor-image');
// Thêm con mới: thêm một mục ở đây, một mục trong PETS của renderer/overlay.js và một mục trong tools/sync.js.
// flower: có cài hoa. wheel: có phản ứng với bánh xe chuột (hàm wheel trong hành vi của con đó). hand: có để ý lúc chuột nằm trên nút hoặc liên kết.
// colors: tên màu -> các màu dùng để vẽ con trỏ. Màu của con vật nằm trong demo, tên phải trùng nhau.
const PETS = {
  'Mèo': { icon: 'icon.png', cursor: dotCursor, flower: true, wheel: true, hand: false,
    colors: { 'Đen': ['#0f0d0e', '#ffffff'], 'Xám': ['#9aa3ac', '#ffffff'], 'Cam': ['#f6ae5e', '#ffffff'], 'Trắng': ['#fffdf8', '#26282a'] } },
  'Cá': { icon: 'icon-ca.png', cursor: bubbleCursor, flower: false, wheel: true, hand: true,
    colors: { 'Xanh baby': ['#6596bc', '#a5caf5'], 'Hồng đào': ['#c77c83', '#f5abb3'], 'Xanh bạc hà': ['#579f83', '#abf5d4'], 'Tím lavender': ['#9483c8', '#cdaaf5'] } },
};
const SIZES = { 'Nhỏ': 0.5, 'Vừa': 0.7, 'Lớn': 1, 'Rất lớn': 1.4 };
// Mỗi con nhớ màu riêng
const defaults = () => ({ pet: 'Mèo', colors: Object.fromEntries(Object.entries(PETS).map(([name, p]) => [name, Object.keys(p.colors)[0]])), size: 0.7, flower: true, sound: false });

function clean(raw) {
  const s = defaults();
  if (!raw || typeof raw !== 'object') return s;
  if (Object.hasOwn(PETS, raw.pet)) s.pet = raw.pet;
  const colors = { 'Mèo': raw.color, ...raw.colors }; // bản 0.1 chỉ có mèo và lưu màu ở "color"
  for (const name in PETS) if (Object.hasOwn(PETS[name].colors, colors[name])) s.colors[name] = colors[name];
  if (Object.values(SIZES).includes(raw.size)) s.size = raw.size;
  for (const k of ['flower', 'sound']) if (typeof raw[k] === 'boolean') s[k] = raw[k];
  return s;
}
function load(file) { try { return clean(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { return defaults(); } }
function save(file, s) { fs.writeFileSync(file, JSON.stringify(s, null, 2)); }
module.exports = { defaults, PETS, SIZES, clean, load, save };
