// Hành vi của cá. Lấy từ demo, thêm: bơi nhanh hơn khi ở xa, không bơi ra ngoài mép màn hình,
// thổi bong bóng khi thức dậy (thay cho phím M của demo), đuổi kịp rồi mới đắc ý hoặc hãm lại.
const CA = (() => {
  const { Fish, DUR, OFFSET, WAVE_TTL, clamp, ease, drawRipple, setColor } = FishArt, pet = new Fish('hover');
  const GAP = OFFSET + 6; // xa hơn demo một chút vì bong bóng làm chuột thật to hơn
  const WAVE = 52; // nửa cạnh tấm vẽ gợn nước
  const HOLD = .34, DRAG = 8; // giữ yên chừng này giây thì thổi bong bóng; nhích quá chừng này điểm là đang kéo thả
  const PACE = { ripple: 265, rush: 390, current: 290, dizzy: 92, shake: 92, hold: 125 }; // còn lại 185
  let waves = [], gladUntil = 0;
  let press = null, clicks = [];
  let flowUntil = 0, flowLast = -9, flowPower = 0, flowDir = 1;
  let speed = 0, fastUntil = 0, rushing = false, samples = [], seen = null, gestureCooldown = 0;

  function blup() {
    if (!sound) return;
    const A = audio(), t = A.currentTime, o = A.createOscillator(), v = A.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(280, t); o.frequency.exponentialRampToValueAtTime(760, t + .07); o.frequency.exponentialRampToValueAtTime(340, t + .16);
    v.gain.setValueAtTime(.001, t); v.gain.linearRampToValueAtTime(.11, t + .023); v.gain.exponentialRampToValueAtTime(.001, t + .19);
    o.connect(v).connect(A.destination); o.start(t); o.stop(t + .2);
  }
  function say() { pet.say = now() + .9; blup(); }
  const doing = (...names) => now() < actionEnd && names.includes(pet.state);
  function play(name) { act(name, DUR[name]); gladUntil = 0; rushing = false; }

  // Gợn nước nằm yên ở chỗ click nên có tấm vẽ riêng, không đi theo cá.
  function splash(k = size) {
    const r = devicePixelRatio, c = document.createElement('canvas');
    c.width = c.height = Math.ceil(WAVE * 2 * k * r); c.style.width = c.style.height = c.width / r + 'px';
    const left = Math.round((mx - WAVE * k) * r) / r, top = Math.round((my - WAVE * k) * r) / r;
    c.style.transform = `translate(${left}px,${top}px)`;
    document.body.prepend(c); // nằm dưới cá
    waves.push({ c, g: c.getContext('2d'), x: mx - left, y: my - top, t: now(), k, r });
    if (waves.length > 6) waves.shift().c.remove();
  }
  function drawWaves(t) {
    waves = waves.filter(w => {
      if (t - w.t >= WAVE_TTL) { w.c.remove(); return false; }
      w.g.setTransform(w.r, 0, 0, w.r, 0, 0); w.g.clearRect(0, 0, w.c.width, w.c.height);
      drawRipple(w.g, w.x, w.y, w.t, t, w.k);
      return true;
    });
  }

  // ----- Thói quen chuột: rê nhanh, xoay vòng, lắc ngang. Chỉ nhớ vài giây gần nhất. -----
  function forget() { samples = []; seen = null; speed = 0; }
  function move(x, y, t) {
    if (press && t - press.t < HOLD && Math.hypot(x - press.x, y - press.y) > DRAG) press = null;
    if (!seen) { seen = { x, y, t }; samples = [seen]; return; }
    const len = Math.hypot(x - seen.x, y - seen.y), dt = t - seen.t;
    if (dt > .28) { samples = []; speed = 0; }
    if (len < 5 && dt < .13) return;
    speed = .6 * speed + .4 * Math.min(len / Math.max(.025, dt), 3200);
    if (speed > 1050) fastUntil = t + .28;
    seen = { x, y, t }; samples.push(seen); samples = samples.filter(p => t - p.t < 2.6);
    if (t < gestureCooldown || samples.length < 12 || press || doing('roll', 'pop', 'return')) return;
    if (circled()) { play('dizzy'); gestureCooldown = t + 3.1; }
    else if (shaken(t)) { play('shake'); gestureCooldown = t + 1.8; }
    else return;
    samples = []; fastUntil = 0;
  }
  const span = list => Math.max(...list) - Math.min(...list);
  function circled() { // quay mãi về một phía, trong một khung gần vuông
    let signed = 0, total = 0, path = 0, last = null;
    for (let i = 1; i < samples.length; i++) {
      const dx = samples[i].x - samples[i - 1].x, dy = samples[i].y - samples[i - 1].y, len = Math.hypot(dx, dy);
      if (len < 4) continue;
      const a = Math.atan2(dy, dx); path += len;
      if (last !== null) { const d = Math.atan2(Math.sin(a - last), Math.cos(a - last)); signed += d; total += Math.abs(d); }
      last = a;
    }
    const w = span(samples.map(p => p.x)), h = span(samples.map(p => p.y)), long = Math.max(w, h), short = Math.min(w, h);
    return Math.abs(signed) > Math.PI * 3.65 && Math.abs(signed) / Math.max(1, total) > .72 && short > 40 && long / short < 2.4 && path > long * 4.4;
  }
  function shaken(t) { // đổi chiều ngang ít nhất ba lần trong chưa đầy một giây
    const recent = samples.filter(p => t - p.t < .95);
    let flips = 0, sign = 0, from = recent[0];
    for (const p of recent) {
      const d = p.x - from.x; if (Math.abs(d) <= 28) continue;
      const s = Math.sign(d); if (sign && s !== sign) flips++;
      sign = s; from = p;
    }
    const w = span(recent.map(p => p.x));
    return flips >= 3 && w > 100 && span(recent.map(p => p.y)) < w * .45;
  }

  function wheel(delta) { // dương = cuộn xuống, 100 = một nấc
    const t = now(), dir = Math.sign(delta), burst = dir === flowDir && t - flowLast < .12 ? flowPower * .48 : 0;
    flowDir = dir; flowLast = t; flowPower = clamp(Math.abs(delta) / 155 + burst, .14, 1);
    flowUntil = t + .25 + flowPower * .14; lastMove = t;
  }

  function step(dt, t) {
    let active = t < actionEnd;
    const locked = active && pet.state === 'roll', idle = t - lastMove;
    const blowing = !!press && t - press.t >= HOLD && !locked;
    const flowing = !blowing && t < flowUntil && !doing('roll', 'dizzy', 'shake', 'pop', 'return');
    pet.flow += ((flowing ? flowPower : 0) - pet.flow) * (1 - Math.exp(-dt * 9)); pet.flowDir = flowDir;
    if (blowing) { pet.set('hold', t); pet.charge = ease((t - press.t - HOLD) / 1.4); }
    else if (flowing) pet.set(flowPower > .8 ? 'current' : flowDir > 0 ? 'dive' : 'rise', t);
    if (blowing || flowing) { actionEnd = gladUntil = 0; active = rushing = false; }

    if (!locked && !(doing('shake') && t - pet.t0 < .28)) aim(136, 11);
    const tx = mx + face * (pet.state === 'ripple' ? GAP - 11 : GAP) * size;
    const ty = clamp(my + (flowing ? flowDir * 30 * pet.flow : 0), 48 * size, innerHeight - 48 * size); // không để mất lưng hay bụng ở mép
    const dx = tx - bx, dy = ty - by, dist = Math.hypot(dx, dy);
    if (!active && t < gladUntil && dist < 70 * size) { act('happy', DUR.happy); gladUntil = 0; active = true; }
    if (active && pet.state === 'happy' && dist > 74 * size) { actionEnd = 0; active = false; }
    const chase = dist > 4.5 * size;
    if (!active && !blowing && !flowing) {
      if (t < fastUntil) rushing = true;
      if (pet.state === 'sleep' && chase && t - pet.t0 > .5) { play('wake'); say(); }
      else if (rushing && (t < fastUntil || dist > 120 * size)) pet.set('rush', t); // ở xa thì bơi gấp tới gần nơi mới hãm
      else if (rushing && idle > .12) play('brake');
      else if (hand && idle > .35 && idle < 6 && dist < 45 * size) pet.set('curious', t);
      else pet.set(chase ? 'swim' : idle >= 6 ? 'sleep' : idle >= 1 ? 'hover' : 'stand', t);
      if (pet.state !== 'rush') rushing = false;
    }
    let go = 0;
    if (!locked && !(active && pet.state === 'happy' && dist < 65 * size) && dist > .1) {
      const s = pet.state, hurry = s === 'ripple' || s === 'rush';
      let max = (PACE[s] || 185) * size;
      if (s === 'shake' && t - pet.t0 < .23) max = 0;
      else if (s !== 'shake' && s !== 'dizzy') max = Math.max(max, hurry ? Math.min(dist * 1.5, 1100) : Math.min(dist * .9, 800));
      const left = Math.max(0, dist - (chase ? 0 : Math.min(dist, 2 * size)));
      go = Math.min(left * (1 - Math.exp(-dt * (s === 'ripple' ? 5.7 : s === 'rush' ? 6.5 : 4.1))), max * dt);
      bx += dx / dist * go; by += dy / dist * go;
    }
    const hx = (mx - bx) * face, hy = my - by, h = Math.max(Math.hypot(hx, hy), 1);
    pet.lookX = hx / h; pet.lookY = hy / h;
    const lean = locked || !chase ? 0 : clamp(Math.atan2(-dy, Math.abs(dx) + 28 * size), -.34, .34);
    pet.update(dt, t, go / size, lean);
    drawWaves(t);
  }

  return {
    pet, step, move, wheel, voice: say,
    half: 120, up: 84, down: 72, mid: 0,
    config(c) { setColor(c.color); },
    start() { bx = mx + GAP * size; by = my; },
    stop() {
      for (const w of waves) w.c.remove(); waves = []; clicks = []; press = null; rushing = false;
      gladUntil = flowUntil = fastUntil = pet.flow = pet.charge = 0; forget();
    },
    back() { play('return'); }, // vừa hiện lại sau khi tạm dừng hoặc bị ẩn
    shift: forget, // sang màn hình khác: toạ độ nhảy, không tính là rê nhanh
    click(twice) {
      const t = now(); clicks = clicks.filter(c => t - c < .85); clicks.push(t);
      if (clicks.length >= 4) { clicks = []; press = null; splash(); blup(); return play('shake'); }
      if (twice) { press = null; return act('roll', DUR.roll); }
      press = { t, x: mx, y: my };
      act('ripple', DUR.ripple); gladUntil = t + 5; splash(); blup();
    },
    release() {
      const blown = press && now() - press.t >= HOLD; press = null; pet.charge = 0;
      if (blown && pet.state === 'hold') { splash(1.15 * size); play('pop'); blup(); }
    },
    fps: t => waves.length ? 60 : pet.state === 'sleep' ? 20 : ['hover', 'curious'].includes(pet.state) && t - pet.t0 > 1 ? 30 : 60,
    get waves() { return waves.length; },
  };
})();
