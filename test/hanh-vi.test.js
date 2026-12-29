// Chạy đúng mã của cửa sổ con vật với đồng hồ giả, không cần màn hình.
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
function world(pet = 'Mèo', color = 'Đen') {
  const on = {}, clock = { t: 0 }, any = new Proxy(function () {}, { get: (_, key) => key === Symbol.toPrimitive ? () => 1 : any, set: () => true, apply: () => any });
  const canvas = { getContext: () => any, style: {}, width: 0, height: 0, remove() {} };
  const c = vm.createContext({ document: { getElementById: () => canvas, createElement: () => ({ ...canvas, style: {} }), body: { prepend() {} } }, Image: function () {}, performance: { now: () => clock.t * 1000 }, Path2D: class { addPath() {} rect() {} arc() {} }, DOMMatrix: class {},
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
  w.on.pointer(900, 600); w.run(.1); assert.equal(w.get('pet.state'), 'stretch'); assert.ok(w.get('pet.say > now()'));
  w.run(1.3); assert.equal(w.get('pet.state'), 'walk'); // vươn vai xong thì đuổi tiếp
});
// Rê chuột theo đường cho trước, mỗi 1/60 giây một điểm; trả về các tư thế đã đi qua
function glide(w, secs, at) {
  const seen = new Set();
  for (let i = 1; i <= secs * 60; i++) { w.on.pointer(...at(i / 60)); w.run(1 / 60); seen.add(w.get('pet.state')); }
  return seen;
}
test('một nấc bánh xe lăn đúng một vòng, cả hai chiều; cuộn dồn thì lăn nhiều vòng rồi dừng', () => {
  const w = world(); w.on.pointer(700, 400); w.run(2);
  const turns = () => { let n = 0, last = 0, max = 0; while (w.get('pet.scrollAngle') !== 0 || !n) { w.run(1 / 60); const a = w.get('pet.scrollAngle'); if (a) last = a; max = Math.max(max, Math.abs(a)); if (++n > 600) assert.fail('lăn mãi không dừng'); } return [Math.round(last / Math.PI / 2), n / 60, max]; };
  for (const delta of [100, -100]) {
    w.on.wheel(delta); w.run(.1); assert.equal(w.get('pet.state'), 'scrollRoll');
    const [n, secs] = turns(); assert.equal(n, Math.sign(delta)); assert.ok(secs < 1.5, 'lăn xong trong 1,5 giây: ' + secs);
    w.run(.5); assert.equal(w.get('pet.state'), 'stand'); assert.ok(w.get('pet.cur.curl') < .05);
  }
  for (let i = 0; i < 40; i++) { w.on.wheel(100); w.run(.05); }
  assert.equal(w.get('pet.state'), 'scrollRoll'); assert.ok(turns()[0] >= 3);
  w.on.wheel(8); w.run(.1); assert.equal(w.get('pet.state'), 'stand', 'chạm nhẹ trackpad thì không lăn');
  for (let i = 0; i < 8; i++) { w.on.wheel(8); w.run(1 / 60); } assert.equal(w.get('pet.state'), 'scrollRoll');
});
test('bánh xe: đánh thức mèo đang ngủ, bỏ cú vồ đang chờ', () => {
  const w = world(); w.on.pointer(700, 400); w.run(9); assert.equal(w.get('pet.state'), 'sleep');
  w.on.wheel(100); w.run(.1); assert.equal(w.get('pet.state'), 'scrollRoll');
  w.run(3); w.on.pointer(100, 400); w.on.click(false); w.on.wheel(100); assert.equal(w.get('con.pending'), null);
  w.on.visible(false); assert.equal(w.get('pet.scrollAngle'), 0); w.on.visible(true); w.run(.2); assert.notEqual(w.get('pet.state'), 'scrollRoll');
});
test('rê chậm thì rón rén, rê nhanh rồi dừng thì phanh, xoay vòng thì chóng mặt', () => {
  const w = world(); w.on.pointer(300, 400); w.run(1.5);
  assert.ok(glide(w, 2, t => [300 + Math.round(60 * t), 400]).has('sneak')); w.run(2);
  glide(w, .5, t => [420 + 1400 * t, 400]);
  let n = 0; while (w.get('pet.state') !== 'brake' && n++ < 150) w.run(1 / 60); assert.ok(n < 150, 'phải phanh khi tới gần');
  w.run(4); const seen = glide(w, 1.6, t => [900 + 70 * Math.cos(t * 9), 400 + 70 * Math.sin(t * 9)]);
  assert.ok(seen.has('dizzy')); w.run(3); assert.equal(w.get('pet.state'), 'sit');
});
test('di chuột bình thường không làm mèo chóng mặt; sang màn hình khác không tính là rê nhanh', () => {
  const w = world(); w.on.pointer(200, 200); w.run(1);
  assert.ok(!glide(w, 4, t => [200 + 250 * t, 400 + 120 * Math.sin(t * 5)]).has('dizzy')); w.run(5);
  w.on.shift({ x: 1536, y: 0 }); w.on.pointer(20, 400); assert.equal(w.get('MEO.pending'), null);
  let braked = false; for (let i = 0; i < 180; i++) { w.run(1 / 60); braked ||= w.get('pet.state') === 'brake'; } assert.ok(!braked);
});
test('đang lăn mà chuột ra mép thì mèo vẫn nằm trong màn hình', () => {
  const w = world(); w.on.pointer(700, 400); w.run(1);
  for (const x of [0, 1535]) for (let i = 0; i < 60; i++) {
    w.on.pointer(x, 400); w.on.wheel(100); w.run(.05); const bx = w.get('bx'); assert.ok(bx > 30 && bx < 1506, String(bx));
  }
});
test('mèo không rửa mặt, không ngáp', () => {
  const w = world(); w.on.pointer(700, 400); const seen = new Set();
  for (let i = 0; i < 900; i++) { w.run(1 / 60); seen.add(w.get('pet.state')); }
  assert.deepEqual([...seen].sort(), ['sit', 'sleep', 'stand', 'walk'].filter(s => seen.has(s))); assert.ok(seen.has('sleep'));
});
test('tiếng meo: chỉ kêu khi bật âm thanh, thức dậy kêu đúng một tiếng; cao độ uốn vòm, hai đầu êm', () => {
  const w = world(), heard = [], node = { connect: n => n, start() {}, gain: {} };
  w.get('globalThis').AudioContext = class { sampleRate = 44100; resume() {} createGain() { return node; } createBufferSource() { return node; } createBuffer() { return { copyToChannel: x => heard.push(x) }; } };
  w.on.voice(); assert.equal(heard.length, 0);
  w.on.config({ pet: 'Mèo', color: 'Đen', size: .7, flower: true, sound: true }); w.on.pointer(700, 400); w.run(9); w.on.pointer(900, 600); w.run(.1);
  assert.equal(heard.length, 1);
  const x = heard[0], n = x.length, max = (a, b) => { let m = 0; for (let i = Math.floor(a * n); i < b * n; i++) m = Math.max(m, Math.abs(x[i])); return m; };
  assert.ok(n > .4 * 44100 && n < .52 * 44100); assert.ok(x.every(v => Math.abs(v) <= 1)); // NaN cũng bị loại ở đây
  assert.ok(max(0, .005) < .05 && max(.995, 1) < .05, 'hai đầu phải êm, không lụp bụp'); assert.ok(max(.2, .65) > .9);
  const pitch = u => { const at = Math.floor(u * n), W = 1200; let best = 0, lag = 0; // tự tương quan
    for (let l = 35; l < 80; l++) { let s = 0; for (let i = 0; i < W; i++) s += x[at + i] * x[at + i + l]; if (s > best) { best = s; lag = l; } } return 44100 / lag; };
  assert.ok(pitch(.4) > pitch(.05) * 1.08 && pitch(.4) > pitch(.85) * 1.15, [.05, .4, .85].map(pitch).join());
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
  w.on.click(false); w.on.release(); w.run(.1); assert.equal(w.get('pet.state'), 'ripple'); assert.equal(w.get('con.waves'), 1);
  w.run(1.8); assert.equal(w.get('pet.state'), 'happy');
  w.run(1.5); assert.equal(w.get('con.waves'), 0);
  w.on.pointer(300, 300); w.on.click(false); w.on.release(); // click ở xa: đuổi tới nơi rồi vẫn đắc ý
  let n = 0; while (w.get('pet.state') !== 'happy' && n++ < 300) w.run(1 / 60);
  assert.ok(n < 300, 'phải đắc ý sau khi tới nơi');
  w.on.click(false); w.on.click(true); w.on.release(); w.run(1); assert.equal(w.get('pet.state'), 'roll');
  w.run(9); assert.equal(w.get('pet.state'), 'sleep');
  w.on.pointer(900, 600); w.run(.1); assert.equal(w.get('pet.state'), 'wake'); assert.ok(w.get('pet.say > now()'));
  w.run(.9); assert.equal(w.get('pet.state'), 'swim');
});
test('cá theo bánh xe: xuống thì lặn, lên thì ngoi, cuộn dồn thì bị nước cuốn, ngừng thì về chỗ cũ', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(700, 400); w.run(1.5); const y = w.get('by');
  w.on.wheel(100); w.run(.2); assert.equal(w.get('pet.state'), 'dive'); assert.ok(w.get('by') > y + 2);
  w.run(2); w.on.wheel(-100); w.run(.2); assert.equal(w.get('pet.state'), 'rise'); assert.ok(w.get('by') < y - 2);
  for (let i = 0; i < 10; i++) { w.on.wheel(100); w.run(.05); } assert.equal(w.get('pet.state'), 'current');
  w.run(3); assert.equal(w.get('pet.state'), 'hover'); assert.ok(Math.abs(w.get('by') - y) < 4);
  w.on.click(false); w.on.click(true); w.on.release(); w.run(.2); w.on.wheel(100); w.run(.1); assert.equal(w.get('pet.state'), 'roll', 'đang lộn vòng thì lộn cho xong');
});
test('cá thổi bong bóng khi nhấn giữ, thả ra thì vỡ; click nhanh hoặc kéo thả thì không', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(700, 400); w.run(1.5);
  w.on.click(false); w.run(.5); assert.equal(w.get('pet.state'), 'hold'); const small = w.get('pet.charge');
  w.on.pointer(760, 400); w.run(1); assert.equal(w.get('pet.state'), 'hold', 'bong bóng đã thổi thì mang theo được'); assert.ok(w.get('pet.charge') > small);
  w.on.release(); assert.equal(w.get('pet.state'), 'pop'); assert.equal(w.get('pet.charge'), 0); assert.equal(w.get('con.waves'), 2);
  w.run(4); assert.equal(w.get('con.waves'), 0);
  w.on.click(false); w.run(.1); w.on.release(); w.run(.5); assert.equal(w.get('pet.state'), 'ripple'); w.run(5);
  w.on.click(false); const seen = glide(w, 2, t => [760 + 200 * t, 400]); w.on.release(); w.run(.05);
  assert.ok(!seen.has('hold') && w.get('pet.state') !== 'pop');
  w.run(4); w.on.click(false); w.run(.6); w.on.visible(false); w.on.visible(true); w.on.release(); w.run(2); assert.notEqual(w.get('pet.state'), 'hold');
});
test('cá chóng mặt khi xoay chuột, giật mình khi lắc chuột hoặc bấm liên hồi; rê bình thường thì không', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(700, 400); w.run(1);
  assert.ok(glide(w, 1.8, t => [630 + 70 * Math.cos(t * 9), 400 + 70 * Math.sin(t * 9)]).has('dizzy')); w.run(5);
  assert.ok(glide(w, 1, t => [700 + 90 * Math.sin(t * 22), 400]).has('shake')); w.run(5);
  for (let i = 0; i < 4; i++) { w.on.click(i % 2 === 1); w.run(.05); w.on.release(); w.run(.1); } assert.equal(w.get('pet.state'), 'shake'); w.run(5);
  const seen = glide(w, 5, t => [200 + 220 * t, 400 + 120 * Math.sin(t * 5)]); assert.ok(!seen.has('dizzy') && !seen.has('shake'), [...seen].join());
});
test('cá bơi gấp khi rê nhanh và chỉ hãm lại khi đã tới gần', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(200, 400); w.run(1);
  glide(w, .5, t => [200 + 2200 * t, 400]); assert.equal(w.get('pet.state'), 'rush');
  let n = 0; while (w.get('pet.state') === 'rush' && n++ < 300) w.run(1 / 60);
  assert.equal(w.get('pet.state'), 'brake'); assert.ok(w.get('Math.abs(bx-(mx+face*67*size))') < 125 * .7);
  w.run(3); assert.equal(w.get('pet.state'), 'hover');
  w.on.shift({ x: 1536, y: 0 }); w.on.pointer(20, 400); w.run(.05); assert.equal(w.get('pet.state'), 'swim', 'sang màn hình khác không tính là rê nhanh');
});
test('cá tò mò khi chuột dừng trên nút, để lâu vẫn ngủ; hiện lại thì mừng', () => {
  const w = world('Cá', 'Xanh baby'); w.on.pointer(700, 400); w.on.hand(true); w.run(1.5); assert.equal(w.get('pet.state'), 'curious');
  w.on.hand(false); w.run(.1); assert.equal(w.get('pet.state'), 'hover'); w.on.hand(true); w.run(6); assert.equal(w.get('pet.state'), 'sleep');
  w.on.visible(false); w.on.visible(true); assert.equal(w.get('pet.state'), 'return'); w.run(1.5); assert.equal(w.get('pet.state'), 'curious');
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
