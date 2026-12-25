// Hành vi của mèo. Lấy từ demo, thêm: chạy nhanh khi ở xa, không chạy ra ngoài mép màn hình.
const MEO = (() => {
  const { Cat, DOT, MID, ROLL_DURATION, setColor, setFlower } = CatArt, pet = new Cat('sit');
  let pending = null;

  function meow() {
    pet.say = now() + .9;
    if (!sound) return;
    const A = audio(), t = A.currentTime, o = A.createOscillator(), f = A.createBiquadFilter(), v = A.createGain(), n = .92 + Math.random() * .16;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(480 * n, t); o.frequency.linearRampToValueAtTime(760 * n, t + .16); o.frequency.linearRampToValueAtTime(430 * n, t + .55);
    f.type = 'bandpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(2000, t + .2); f.frequency.linearRampToValueAtTime(900, t + .55);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.22, t + .08); v.gain.exponentialRampToValueAtTime(.0001, t + .6);
    o.connect(f).connect(v).connect(A.destination); o.start(t); o.stop(t + .62);
  }

  function step(dt, t) {
    const rolling = pet.state === 'roll' && t < actionEnd;
    if (!rolling) aim(98, 15);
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

  return {
    pet, step, voice: meow,
    half: 104, up: 122, down: 16, mid: MID, // tấm vẽ: nửa ngang, trên, dưới; mid = lệch từ gốc hình tới tâm thân
    config(c) { setColor(c.color); setFlower(c.flower); },
    start() { bx = mx + (DOT + MID) * size; by = Math.max(my + 5 * size, 82 * size); },
    stop() { pending = null; },
    click(twice) { lastMove = now(); if (!twice) actionEnd = 0; pending = twice ? 'roll' : 'swat'; },
    fps: t => pet.state === 'sleep' && pet.cur.sleep > .97 ? 15 : pet.state === 'sit' && t - pet.t0 > 1 ? 30 : 60,
    get pending() { return pending; },
  };
})();
