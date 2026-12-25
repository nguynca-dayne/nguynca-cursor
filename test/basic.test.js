const test = require('node:test'), assert = require('node:assert');
const { dotCursor } = require('../cursor-image'), { clean, DEFAULTS } = require('../settings'), { isFullscreen } = require('../win32');

test('chấm: điểm click ở tâm, tâm đục, góc trong suốt', () => {
  for (const scale of [0.8, 1, 1.25, 2.8]) {
    const c = dotCursor('#0f0d0e', '#ffffff', scale), n = c.size, px = (x, y) => c.data.subarray(62 + ((n - 1 - y) * n + x) * 4).subarray(0, 4);
    assert.equal(c.data.readUInt16LE(10), n / 2);
    assert.deepEqual([...px(n / 2, n / 2)], [0x0e, 0x0d, 0x0f, 255]);
    assert.equal(px(0, 0)[3], 0);
    assert.ok(n >= 18 * scale);
    assert.equal(c.data.length, 22 + c.data.readUInt32LE(14));
  }
});
test('cài đặt hỏng thì về mặc định', () => {
  assert.deepEqual(clean(null), DEFAULTS);
  assert.deepEqual(clean({ color: 'Tím', size: 99, sound: 'x', flower: false }), { ...DEFAULTS, flower: false });
});
test('nhận ra toàn màn hình nhưng bỏ qua cửa sổ phóng to', () => {
  const m = { left: 0, top: 0, right: 1920, bottom: 1080 };
  assert.equal(isFullscreen(m, m, 0x94000000), true);
  assert.equal(isFullscreen({ left: -8, top: -8, right: 1928, bottom: 1088 }, m, 0x15CF0000), false);
  assert.equal(isFullscreen({ left: 0, top: 0, right: 1920, bottom: 1032 }, m, 0x94000000), false);
});
