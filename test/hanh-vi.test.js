// Chạy đúng mã của cửa sổ con vật với đồng hồ giả, không cần màn hình.
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
function world(pet = 'Mèo', color = 'Đen') {
  const on = {}, clock = { t: 0 }, any = new Proxy(function () {}, { get: () => any, set: () => true, apply: () => any });
  const canvas = { getContext: () => any, style: {}, width: 0, height: 0, remove() {} };
  const c = vm.createContext({ document: { getElementById: () => canvas, createElement: () => ({ ...canvas, style: {} }), body: { prepend() {} } }, Image: function () {}, performance: { now: () => clock.t * 1000 }, Path2D: function () {},
    innerWidth: 1536, innerHeight: 863, devicePixelRatio: 1.25, setTimeout: () => 0, clearTimeout() {}, console, app: { on: (n, f) => { on[n] = f; }, ready() {} } });
  for (const f of ['cat-shape.js', 'cat.js', 'fish-shape.js', 'fish.js', 'overlay.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../renderer', f), 'utf8'), c);
  const get = s => vm.runInContext(s, c);
  on.config({ pet, color, size: .7, flower: true, sound: false }); on.visible(true);
  return { on, get, run(s) { for (let i = 0; i < Math.round(s * 60); i++) { clock.t += 1 / 60; get('loop()'); } } };
}
test('đuổi, vồ, lăn, ngủ, thức dậy kêu meo', () => {
  const w = world(); w.on.pointer(200, 400); w.run(2);
  w.on.pointer(1200, 500); w.run(.2); assert.equal(w.get('pet.state'), 'walk');
  w.run(3); assert.equal(w.get('pet.state'), 'sit');
  w.on.pointer(300, 300); w.on.click(false);
  let n = 0; while (w.get('pet.state') !== 'swat' && n++ < 120) w.run(1 / 60);
  assert.ok(n < 60, 'phải tới nơi trong 1 giây'); assert.ok(w.get('Math.hypot(bx-(mx+face*50*size),by-(my+5*size))') < 9 * .7);
  w.on.click(false); w.on.click(true); w.run(1.4); assert.equal(w.get('pet.state'), 'roll'); assert.ok(w.get('pet.cur.roll') > .95);
  w.run(12); assert.equal(w.get('pet.state'), 'sleep');
  w.on.pointer(900, 600); w.run(.1); assert.equal(w.get('pet.state'), 'walk'); assert.ok(w.get('pet.say > now()'));
});
test('mèo luôn nằm trong màn hình ở bốn góc và vẫn vồ được', () => {
  const w = world(); w.on.pointer(700, 400);
  for (const [x, y] of [[0, 0], [1535, 0], [1535, 860], [0, 860]]) {
    w.on.pointer(x, y); w.on.click(false); w.run(3);
    const bx = w.get('bx'), by = w.get('by');
    assert.ok(bx > 25 && bx < 1511 && by > 55, `góc ${x},${y}: ${bx},${by}`); assert.equal(w.get('con.pending'), null);
  }
});
test('cá: bơi, gợn nước, đắc ý, lộn vòng, ngủ, thức dậy thổi bong bóng', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(200, 400); w.run(2);
  w.on.pointer(1200, 500); w.run(.2); assert.equal(w.get('pet.state'), 'swim');
  w.run(4.5); assert.equal(w.get('pet.state'), 'hover'); assert.ok(w.get('Math.hypot(bx-(mx+face*67*size),by-my)') < 5 * .7, 'phải theo kịp chuột');
  w.on.click(false); w.run(.1); assert.equal(w.get('pet.state'), 'ripple'); assert.equal(w.get('con.waves'), 1);
  w.run(1.8); assert.equal(w.get('pet.state'), 'happy');
  w.run(1.5); assert.equal(w.get('con.waves'), 0);
  w.on.pointer(300, 300); w.on.click(false); // click ở xa: đuổi tới nơi rồi vẫn đắc ý
  let n = 0; while (w.get('pet.state') !== 'happy' && n++ < 300) w.run(1 / 60);
  assert.ok(n < 300, 'phải đắc ý sau khi tới nơi');
  w.on.click(false); w.on.click(true); w.run(1); assert.equal(w.get('pet.state'), 'roll');
  w.run(9); assert.equal(w.get('pet.state'), 'sleep');
  w.on.pointer(900, 600); w.run(.1); assert.equal(w.get('pet.state'), 'swim'); assert.ok(w.get('pet.say > now()'));
});
test('cá luôn nằm trong màn hình ở bốn góc', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(700, 400);
  for (const [x, y] of [[0, 0], [1535, 0], [1535, 860], [0, 860]]) {
    w.on.pointer(x, y); w.run(6);
    const bx = w.get('bx'), by = w.get('by');
    assert.ok(bx > 40 && bx < 1496 && by > 32 && by < 831, `góc ${x},${y}: ${bx},${by}`);
  }
});
test('đổi qua đổi lại mèo và cá giữa lúc đang làm trò', () => {
  const w = world(), pick = (pet, color) => w.on.config({ pet, color, size: .7, flower: true, sound: false });
  w.on.pointer(700, 400); w.on.click(false); w.run(.1);
  pick('Cá', 'Hồng đào'); w.run(.5); assert.equal(w.get('con === CA'), true); assert.equal(w.get('MEO.pending'), null);
  w.on.click(false); w.run(.2); assert.equal(w.get('con.waves'), 1);
  pick('Mèo', 'Cam'); w.run(.5); assert.equal(w.get('CA.waves'), 0);
  w.on.click(false); w.run(.3); assert.equal(w.get('pet.state'), 'swat');
});
