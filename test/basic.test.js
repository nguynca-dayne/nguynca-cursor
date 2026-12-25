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
    const c = bubbleCursor(scale, '#6596bc'), n = c.size, alpha = (x, y) => c.data[62 + ((n - 1 - y) * n + x) * 4 + 3];
    assert.equal(c.data.readUInt16LE(10), n / 2);
    assert.ok(alpha(n / 2 + Math.round(8 * scale), n / 2) > 240);
    assert.ok(alpha(n / 2, n / 2) > 120 && alpha(n / 2, n / 2) < 220);
    assert.equal(alpha(0, 0), 0); assert.ok(n / 2 > 9.8 * scale);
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
