// Phần chung cho mọi con vật: vị trí chuột, vòng lặp, tấm vẽ nhỏ đi theo con vật.
// Hình từng con ở *-shape.js, hành vi từng con ở cat.js và fish.js.
const cv = document.getElementById('pet'), g = cv.getContext('2d');
const now = () => performance.now() / 1000;
const PETS = { 'Mèo': MEO, 'Cá': CA };
let con = MEO, pet = con.pet;
let size = .7, sound = false, hand = false, visible = false, started = false;
let mx = 0, my = 0, bx = 0, by = 0, face = 1, faceTo = 1;
let lastMove = now(), actionEnd = 0, prev = now(), timer = 0;

function act(name, secs) { pet.state = name; pet.t0 = now(); actionEnd = now() + secs; lastMove = now(); }
function audio() { const A = audio.ctx ||= new AudioContext(); A.resume(); return A; }
// Quay mặt về phía chấm. Sát mép màn hình thì đứng ở bên còn chỗ.
function aim(room, slack) {
  if (mx + room * size > innerWidth) faceTo = -1;
  else if (mx - room * size < 0) faceTo = 1;
  else if ((mx - bx) * faceTo > slack * size) faceTo = -faceTo;
  if (face !== faceTo) { face = faceTo; pet.turn = 1; }
}

// Chỉ vẽ trên một tấm nhỏ đi theo con vật, không vẽ lại cả màn hình
function paint() {
  const r = devicePixelRatio, w = Math.ceil(con.half * 2 * size * r), h = Math.ceil((con.up + con.down) * size * r);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w / r + 'px'; cv.style.height = h / r + 'px'; }
  const left = Math.round((bx - con.half * size) * r) / r, top = Math.round((by - con.up * size) * r) / r;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  g.setTransform(r, 0, 0, r, 0, 0);
  pet.draw(g, bx - left - con.mid * size * face, by - top, size, face);
  cv.style.transform = `translate(${left}px,${top}px)`;
}
function loop() {
  if (!visible) return;
  const t = now(), dt = Math.min(Math.max(t - prev, .001), .05); prev = t;
  con.step(dt, t); paint();
  timer = setTimeout(loop, Math.max(0, 1000 / con.fps(t) - (now() - t) * 1000));
}
function wake() { if (visible) { clearTimeout(timer); timer = setTimeout(loop, 0); } }

app.on('config', c => {
  size = c.size; sound = c.sound;
  if (PETS[c.pet] !== con) {
    con.stop(); con = PETS[c.pet]; pet = con.pet;
    pet.state = 'stand'; pet.t0 = lastMove = now(); actionEnd = 0;
    if (started) con.start();
  }
  con.config(c); wake();
});
app.on('visible', v => { visible = v; clearTimeout(timer); if (v) { prev = lastMove = now(); if (started) con.back?.(); loop(); } else con.stop(); });
app.on('shift', d => { bx += d.x; by += d.y; con.shift?.(); });
app.on('pointer', (x, y) => {
  con.move?.(x, y, now());
  mx = x; my = y; lastMove = now();
  if (!started) { started = true; con.start(); }
  if (con.fps(now()) < 60) wake();
});
app.on('click', twice => { con.click(twice); wake(); });
app.on('release', () => { con.release?.(); wake(); });
app.on('hand', v => { hand = v; wake(); }); // chuột đang là hình bàn tay, tức là nằm trên nút hoặc liên kết
app.on('wheel', delta => { if (started && con.wheel) { con.wheel(delta); wake(); } });
app.on('voice', () => con.voice());
app.ready();
