// Mèo đuổi theo con trỏ thật. Hành vi lấy từ demo, thêm: chạy nhanh khi ở xa, không chạy ra ngoài mép màn hình.
const cv = document.getElementById('cat'), g = cv.getContext('2d');
const now = () => performance.now() / 1000;
const pet = new Cat('sit');
let size = .7, sound = false, visible = false, started = false;
let mx = 0, my = 0, bx = 0, by = 0, face = 1, faceTo = 1;
let lastMove = now(), actionEnd = 0, pending = null, prev = now(), timer = 0;

function act(name, secs) { pet.state = name; pet.t0 = now(); actionEnd = now() + secs; lastMove = now(); }
function meow() {
  pet.say = now() + .9;
  if (!sound) return;
  const A = meow.ctx ||= new AudioContext(); A.resume();
  const t = A.currentTime, o = A.createOscillator(), f = A.createBiquadFilter(), v = A.createGain(), n = .92 + Math.random() * .16;
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(480 * n, t); o.frequency.linearRampToValueAtTime(760 * n, t + .16); o.frequency.linearRampToValueAtTime(430 * n, t + .55);
  f.type = 'bandpass'; f.Q.value = 3;
  f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(2000, t + .2); f.frequency.linearRampToValueAtTime(900, t + .55);
  v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.22, t + .08); v.gain.exponentialRampToValueAtTime(.0001, t + .6);
  o.connect(f).connect(v).connect(A.destination); o.start(t); o.stop(t + .62);
}

function step(dt, t) {
  const rolling = pet.state === 'roll' && t < actionEnd, room = 98 * size;
  if (!rolling) {
    if (mx + room > innerWidth) faceTo = -1;      // sát mép phải: đứng bên trái chấm
    else if (mx - room < 0) faceTo = 1;           // sát mép trái: đứng bên phải chấm
    else if ((mx - bx) * faceTo > 15 * size) faceTo = -faceTo;
    if (face !== faceTo) { face = faceTo; pet.turn = 1; }
  }
  const tx = mx + face * (DOT + MID) * size, ty = Math.max(my + 5 * size, 82 * size); // không để mất đầu ở mép trên
  const dx = tx - bx, dy = ty - by, dist = Math.hypot(dx, dy);
  if (rolling && dist > 120 * size) actionEnd = 0;
  if (pending && dist < 9 * size) { // tới sát chấm rồi mới vồ hoặc lăn
    act(pending, pending === 'swat' ? .75 : ROLL_DURATION);
    if (pending === 'swat') pet.smug = t + 2.6;
    pending = null;
  }
  const still = pet.state === 'roll' && t < actionEnd, pounce = pet.state === 'swat' && t < actionEnd;
  const chasing = dist > 4.5 * size, idle = t - lastMove;
  if (t >= actionEnd) {
    if (pet.state === 'sleep' && chasing && pet.cur.sleep > .8) meow();
    pet.set(chasing ? 'walk' : idle > 6 ? 'sleep' : idle > 1 ? 'sit' : 'stand', t);
  }
  let go = 0;
  if (!still && dist > .1) {
    const waking = pet.cur.sleep > .28 || pet.cur.roll > .35;
    const max = pending ? Math.max(1500 * size, dist * 5) : pounce ? 900 * size : waking ? 115 * size : Math.max(320 * size, Math.min(dist * 2.4, 2200));
    const stop = chasing || pounce ? 0 : Math.min(2 * size, dist);
    go = Math.min(Math.max(0, dist - stop) * (1 - Math.exp(-dt * (pending || pounce ? 13 : 7))), max * dt);
    bx += dx / dist * go; by += dy / dist * go;
  }
  const hx = (mx - (bx - 18 * size * face)) * face, hy = my - (by - 34 * size), h = Math.max(Math.hypot(hx, hy), 1);
  pet.lookX = hx / h; pet.lookY = hy / h;
  pet.update(dt, t, Math.min(go / size * .225, dt * 30));
}

// Chỉ vẽ trên một tấm nhỏ đi theo mèo, không vẽ lại cả màn hình
const HALF = 104, UP = 122, DOWN = 16;
function paint() {
  const r = devicePixelRatio, w = Math.ceil(HALF * 2 * size * r), h = Math.ceil((UP + DOWN) * size * r);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w / r + 'px'; cv.style.height = h / r + 'px'; }
  const left = Math.round((bx - HALF * size) * r) / r, top = Math.round((by - UP * size) * r) / r;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  g.setTransform(r, 0, 0, r, 0, 0);
  pet.draw(g, bx - left - MID * size * face, by - top, size, face);
  cv.style.transform = `translate(${left}px,${top}px)`;
}
function loop() {
  if (!visible) return;
  const t = now(), dt = Math.min(Math.max(t - prev, .001), .05); prev = t;
  step(dt, t); paint();
  const calm = pet.state === 'sleep' && pet.cur.sleep > .97 ? 15 : pet.state === 'sit' && t - pet.t0 > 1 ? 30 : 60;
  timer = setTimeout(loop, Math.max(0, 1000 / calm - (now() - t) * 1000));
}
function wake() { if (visible) { clearTimeout(timer); timer = setTimeout(loop, 0); } }

app.on('config', c => { color = COLORS[c.color]; size = c.size; flower = c.flower; sound = c.sound; });
app.on('visible', v => { visible = v; clearTimeout(timer); if (v) { prev = lastMove = now(); loop(); } });
app.on('shift', d => { bx += d.x; by += d.y; });
app.on('pointer', (x, y) => {
  mx = x; my = y; lastMove = now();
  if (!started) { started = true; bx = x + 50 * size; by = Math.max(y + 5 * size, 82 * size); }
  if (pet.state === 'sleep' || pet.state === 'sit') wake();
});
app.on('click', twice => { lastMove = now(); if (!twice) actionEnd = 0; pending = twice ? 'roll' : 'swat'; wake(); });
app.on('meow', meow);
app.ready();
