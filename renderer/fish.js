// Hành vi của cá. Lấy từ demo, thêm: bơi nhanh hơn khi ở xa, không bơi ra ngoài mép màn hình,
// thổi bong bóng khi thức dậy (thay cho phím M của demo), đuổi kịp rồi mới đắc ý.
const CA = (() => {
  const { Fish, DUR, OFFSET, WAVE_TTL, drawRipple, setColor } = FishArt, pet = new Fish('hover');
  const GAP = OFFSET + 6; // xa hơn demo một chút vì bong bóng làm chuột thật to hơn
  const WAVE = 52; // nửa cạnh tấm vẽ gợn nước
  let waves = [], gladUntil = 0;

  function blup() {
    if (!sound) return;
    const A = audio(), t = A.currentTime, o = A.createOscillator(), v = A.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(280, t); o.frequency.exponentialRampToValueAtTime(760, t + .07); o.frequency.exponentialRampToValueAtTime(340, t + .16);
    v.gain.setValueAtTime(.001, t); v.gain.linearRampToValueAtTime(.11, t + .023); v.gain.exponentialRampToValueAtTime(.001, t + .19);
    o.connect(v).connect(A.destination); o.start(t); o.stop(t + .2);
  }
  function say() { pet.say = now() + .9; blup(); }

  // Gợn nước nằm yên ở chỗ click nên có tấm vẽ riêng, không đi theo cá.
  function splash() {
    const r = devicePixelRatio, c = document.createElement('canvas');
    c.width = c.height = Math.ceil(WAVE * 2 * size * r); c.style.width = c.style.height = c.width / r + 'px';
    const left = Math.round((mx - WAVE * size) * r) / r, top = Math.round((my - WAVE * size) * r) / r;
    c.style.transform = `translate(${left}px,${top}px)`;
    document.body.prepend(c); // nằm dưới cá
    waves.push({ c, g: c.getContext('2d'), x: mx - left, y: my - top, t: now(), k: size, r });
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

  function step(dt, t) {
    let active = t < actionEnd;
    const locked = active && pet.state === 'roll', idle = t - lastMove;
    if (!locked) aim(136, 11);
    const tx = mx + face * (pet.state === 'ripple' ? GAP - 11 : GAP) * size;
    const ty = Math.min(Math.max(my, 48 * size), innerHeight - 48 * size); // không để mất lưng hay bụng ở mép
    const dx = tx - bx, dy = ty - by, dist = Math.hypot(dx, dy);
    if (!active && t < gladUntil && dist < 70 * size) { act('happy', DUR.happy); gladUntil = 0; active = true; }
    if (active && pet.state === 'happy' && dist > 74 * size) { actionEnd = 0; active = false; }
    const chase = dist > 4.5 * size;
    if (!active) {
      if (pet.state === 'sleep' && chase && t - pet.t0 > .5) say();
      pet.set(chase ? 'swim' : idle >= 6 ? 'sleep' : idle >= 1 ? 'hover' : 'stand', t);
    }
    let go = 0;
    if (!locked && !(active && pet.state === 'happy' && dist < 65 * size) && dist > .1) {
      const rush = pet.state === 'ripple';
      const max = rush ? Math.max(265 * size, Math.min(dist * 1.5, 1100)) : Math.max(185 * size, Math.min(dist * .9, 800));
      const left = Math.max(0, dist - (chase ? 0 : Math.min(dist, 2 * size)));
      go = Math.min(left * (1 - Math.exp(-dt * (rush ? 5.7 : 4.1))), max * dt);
      bx += dx / dist * go; by += dy / dist * go;
    }
    const lean = locked || !chase ? 0 : Math.max(-.34, Math.min(.34, Math.atan2(-dy, Math.abs(dx) + 28 * size)));
    pet.update(dt, t, go / size, lean);
    drawWaves(t);
  }

  return {
    pet, step, voice: say,
    half: 84, up: 84, down: 72, mid: 0,
    config(c) { setColor(c.color); },
    start() { bx = mx + GAP * size; by = my; },
    stop() { for (const w of waves) w.c.remove(); waves = []; gladUntil = 0; },
    click(twice) {
      if (twice) return act('roll', DUR.roll);
      act('ripple', DUR.ripple); gladUntil = now() + 5; splash(); blup();
    },
    fps: t => waves.length ? 60 : pet.state === 'sleep' ? 20 : pet.state === 'hover' && t - pet.t0 > 1 ? 30 : 60,
    get waves() { return waves.length; },
  };
})();
