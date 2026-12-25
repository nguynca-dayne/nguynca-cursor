// Chạy đúng mã của cửa sổ mèo với đồng hồ giả, không cần màn hình.
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
function world() {
  const on = {}, clock = { t: 0 }, any = new Proxy(function () {}, { get: () => any, set: () => true, apply: () => any });
  const canvas = { getContext: () => any, style: {}, width: 0, height: 0 };
  const c = vm.createContext({ document: { getElementById: () => canvas }, performance: { now: () => clock.t * 1000 }, Path2D: function () {},
    innerWidth: 1536, innerHeight: 863, devicePixelRatio: 1.25, setTimeout: () => 0, clearTimeout() {}, console, app: { on: (n, f) => { on[n] = f; }, ready() {} } });
  for (const f of ['cat-shape.js', 'overlay.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../renderer', f), 'utf8'), c);
  const get = s => vm.runInContext(s, c);
  on.config({ color: 'Đen', size: .7, flower: true, sound: false }); on.visible(true);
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
    assert.ok(bx > 25 && bx < 1511 && by > 55, `góc ${x},${y}: ${bx},${by}`); assert.equal(w.get('pending'), null);
  }
});
