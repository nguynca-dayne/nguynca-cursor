const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { dotCursor, bubbleCursor } = require('../cursor-image'), { clean, defaults, PETS } = require('../settings'), { isFullscreen } = require('../win32');

test('chấm: điểm click ở tâm, tâm đục, góc trong suốt', () => {
  for (const scale of [0.8, 1, 1.25, 2.8]) {
    const c = dotCursor(scale, '#0f0d0e', '#ffffff'), n = c.size, px = (x, y) => c.data.subarray(62 + ((n - 1 - y) * n + x) * 4).subarray(0, 4);
    assert.equal(c.data.readUInt16LE(10), n / 2);
    assert.deepEqual([...px(n / 2, n / 2)], [0x0e, 0x0d, 0x0f, 255]);
    assert.equal(px(0, 0)[3], 0);
    assert.ok(n >= 18 * scale);
    assert.equal(c.data.length, 22 + c.data.readUInt32LE(14));
  }
});
test('bong bóng: viền rõ, lòng trong hơn viền, góc trong suốt, điểm click ở tâm', () => {
  for (const scale of [0.8, 1, 1.25, 2.8]) {
    const c = bubbleCursor(scale, '#6596bc', '#a5caf5'), n = c.size, alpha = (x, y) => c.data[62 + ((n - 1 - y) * n + x) * 4 + 3];
    assert.equal(c.data.readUInt16LE(10), n / 2);
    assert.ok(alpha(n / 2 + Math.round(8 * scale), n / 2) > 240);
    assert.ok(alpha(n / 2, n / 2) > 120 && alpha(n / 2, n / 2) < 220);
    assert.equal(alpha(0, 0), 0); assert.ok(n / 2 > 9.8 * scale);
  }
});
test('bong bóng đổi màu theo cá: con trỏ và bong bóng cá thổi cùng tông với thân cá', () => {
  const { SHAPES, build } = require('../tools/sync'), fish = SHAPES.find(s => s.name === 'FishArt');
  const art = new Function('Image', build(fish).replace(/return \{ (?=Fish,)/, 'return { waterBubble, COLORS, ') + 'return FishArt;')(function () {});
  const hue = ([r, g, b]) => (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI + 360) % 360;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const body = { 'Xanh baby': '#a5caf5', 'Hồng đào': '#f5abb3', 'Xanh bạc hà': '#abf5d4', 'Tím lavender': '#cdaaf5' }; // đo từ ảnh cá đã tô màu
  assert.deepEqual(Object.keys(PETS['Cá'].colors), Object.keys(body));
  for (const [name, colors] of Object.entries(PETS['Cá'].colors)) {
    assert.deepEqual(colors, [art.COLORS[name].inner, art.COLORS[name].bubble], name + ': con trỏ phải lấy đúng màu trong demo');
    const c = bubbleCursor(2, ...colors), n = c.size, o = 62 + ((n - 1 - n / 2) * n + n / 2) * 4, mid = [2, 1, 0].map(i => c.data[o + i]);
    const off = Math.abs((hue(mid) - hue(rgb(body[name])) + 540) % 360 - 180);
    assert.ok(off < 8, `${name}: ruột con trỏ lệch ${off.toFixed()}° so với thân cá`);
    const fills = [], g = new Proxy({}, { get: () => () => {}, set: (_, k, v) => { if (k === 'fillStyle') fills.push(v); return true; } });
    art.setColor(name); art.waterBubble(g, 0, 0, 5);
    assert.ok(fills.some(f => f.startsWith(body[name])), `${name}: bong bóng cá thổi tô ${fills}`);
  }
});
test('cài đặt hỏng thì về mặc định', () => {
  assert.deepEqual(clean(null), defaults());
  assert.deepEqual(clean({ pet: 'Voi', color: 'Tím', colors: { 'Cá': 'Đen' }, size: 99, sound: 'x', flower: false }), { ...defaults(), flower: false });
});
test('giữ màu mèo từ bản 0.1, mỗi con nhớ màu riêng', () => {
  assert.deepEqual(clean({ color: 'Trắng', size: .7, flower: true, sound: false }).colors, { 'Mèo': 'Trắng', 'Cá': 'Xanh baby' });
  assert.deepEqual(clean({ pet: 'Cá', colors: { 'Mèo': 'Cam', 'Cá': 'Hồng đào' } }), { ...defaults(), pet: 'Cá', colors: { 'Mèo': 'Cam', 'Cá': 'Hồng đào' } });
});
test('hình trong app khớp demo; màu và biểu tượng có đủ', () => {
  const { SHAPES, build, target } = require('../tools/sync'), read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  for (const s of SHAPES) assert.ok(read(target(s)) === build(s), s.out + ' cũ, chạy "npm run sync"');
  const shapes = SHAPES.map(build).join('');
  for (const p of Object.values(PETS)) {
    assert.ok(fs.existsSync(path.join(__dirname, '../assets', p.icon)), p.icon);
    for (const color in p.colors) assert.ok(shapes.includes(`'${color}'`), color);
  }
});
test('nhận ra toàn màn hình nhưng bỏ qua cửa sổ phóng to', () => {
  const m = { left: 0, top: 0, right: 1920, bottom: 1080 };
  assert.equal(isFullscreen(m, m, 0x94000000), true);
  assert.equal(isFullscreen({ left: -8, top: -8, right: 1928, bottom: 1088 }, m, 0x15CF0000), false);
  assert.equal(isFullscreen({ left: 0, top: 0, right: 1920, bottom: 1032 }, m, 0x94000000), false);
});
