// Hành vi của mèo. Lấy từ demo, thêm: chạy nhanh khi ở xa, không chạy ra ngoài mép màn hình, kêu khi thức dậy.
const MEO = (() => {
  const { Cat, DOT, MID, TAU, ACTIONS, ROLL, lerp, ease, circleGesture, setColor, setFlower } = CatArt, pet = new Cat('sit');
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

  // ----- Thói quen chuột: rê chậm, rê nhanh rồi dừng, xoay vòng. Chỉ nhớ vài giây gần nhất. -----
  let speed = 0, slowSince = 0, recentFast = -Infinity, brakePending = false, pendingDizzy = false, circleCooldown = 0;
  let samples = [], seen = { x: 0, y: 0, t: -Infinity };
  function forget() { samples = []; pendingDizzy = brakePending = false; }
  function move(x, y, t) {
    const d = Math.hypot(x - seen.x, y - seen.y), dt = t - seen.t;
    if (dt < .008) return; // hai tin tới sát nhau: gộp vào lần sau, nếu không tốc độ sẽ vọt lên sai
    seen = { x, y, t };
    if (dt > .27) { samples = []; speed = slowSince = 0; if (d > 90 && dt < .5) { recentFast = t; brakePending = true; } }
    else {
      const v = Math.min(2000, d / dt), low = pet.state === 'sneak';
      speed += (v - speed) * (1 - Math.exp(-dt * 12));
      if (v > 410 || speed > 360) { recentFast = t; brakePending = true; }
      if (speed >= (low ? 4 : 10) && speed <= (low ? 180 : 145) && v < (low ? 290 : 230)) {
        slowSince ||= t;
        if (t - slowSince > .28) brakePending = false;
      } else slowSince = 0;
    }
    const p = samples.at(-1);
    if (p && Math.hypot(x - p.x, y - p.y) <= 2.5) return;
    samples.push({ x, y, t }); samples = samples.filter(v => v.t >= t - 1.75).slice(-110);
    if (t > circleCooldown && circleGesture(samples)) { pendingDizzy = true; circleCooldown = t + 4; samples = []; }
  }

  // ----- Cuộn tròn theo bánh xe: còn cuộn thì còn lăn, ngừng thì lăn nốt cho mặt về phía trước rồi đứng dậy. -----
  const scroll = { on: false, want: 1, ang: 0, vel: 0, heat: 0, last: -9, goal: null, small: 0, smallAt: 0 };
  function resetScroll(t) {
    scroll.on = false; scroll.goal = null; scroll.vel = scroll.ang = scroll.heat = scroll.small = 0;
    pet.scrollAngle = pet.cur.curl = 0; if (pet.state === 'scrollRoll') pet.set('stand', t);
  }
  function kick(dir, notches, t) {
    if (!scroll.on) { scroll.on = true; scroll.ang = scroll.vel = scroll.heat = 0; pet.smug = pet.turn = 0; }
    scroll.want = dir; scroll.last = t; scroll.goal = null; scroll.heat = Math.min(1, scroll.heat + .13 * notches);
    actionEnd = 0; pending = null; pet.set('scrollRoll', t);
  }
  function wheel(delta) { // dương = cuộn xuống, 100 = một nấc
    const t = now(), dir = Math.sign(delta), m = Math.abs(delta);
    if (m >= 30) return kick(dir, Math.min(3, m / 100), t);
    // Trackpad phát nhiều bước rất nhỏ: chạm nhẹ thì bỏ qua, vuốt thật mới lăn.
    if (t - scroll.smallAt > .25 || Math.sign(scroll.small) !== dir) scroll.small = 0;
    scroll.small += delta; scroll.smallAt = t;
    if (Math.abs(scroll.small) >= 45 || (scroll.on && scroll.want === dir)) kick(dir, m / 100, t);
  }
  function stepScroll(dt, t) {
    if (!scroll.on) return false;
    lastMove = t; forget();
    scroll.heat *= Math.exp(-dt / .55);
    const cruise = lerp(ROLL.slow, ROLL.fast, scroll.heat);
    let want;
    if (t - scroll.last < ROLL.hold) want = scroll.want * cruise;
    else {
      if (scroll.goal === null) { // điểm dừng gần nhất còn đủ đoạn để hãm êm; không dừng khựng, không quay ngược
        const d = scroll.vel * scroll.want >= 0 ? scroll.want : Math.sign(scroll.vel);
        const need = Math.max(.5, (scroll.vel ** 2 - ROLL.land ** 2) / (2 * ROLL.brake) * .85);
        scroll.goal = d * Math.ceil((d * scroll.ang + need) / TAU) * TAU;
      }
      const left = scroll.goal - scroll.ang;
      want = Math.sign(left) * Math.min(cruise, Math.sqrt(ROLL.land ** 2 + 2 * ROLL.brake * Math.abs(left)));
      if (Math.abs(left) < 1.05) pet.set('stand', t); // gần về vị trí đầu: vừa lăn nốt vừa duỗi chân
    }
    const before = scroll.ang;
    scroll.vel += (want - scroll.vel) * (1 - Math.exp(-dt * (scroll.goal === null ? 11 : 24)));
    scroll.ang += scroll.vel * dt;
    if (scroll.goal !== null && (scroll.goal - before) * (scroll.goal - scroll.ang) <= 0) {
      scroll.on = false; scroll.goal = null; scroll.ang = scroll.vel = 0; pet.landed = t; pet.set('stand', t);
    }
    pet.scrollAngle = scroll.ang;
    // Chuột di chuyển trong lúc cuộn thì quả bóng lăn theo, không đổi hướng mặt giữa chừng.
    const [dx, dy, dist] = gap(52);
    if (dist > 4.5 * size) {
      const go = Math.min(dist * (1 - Math.exp(-dt * 7)), top(300, dist) * dt);
      bx += dx / dist * go; by += dy / dist * go;
    }
    pet.update(dt, t, 0);
    return true;
  }

  // Đường tới chỗ đứng cạnh chấm. Không để mất đầu ở mép trên; side = chừa thêm hai bên, cho lúc không quay mặt được.
  function gap(side = 0) {
    let tx = mx + face * (DOT + MID) * size;
    if (side) tx = Math.min(Math.max(tx, side * size), innerWidth - side * size);
    const dx = tx - bx, dy = Math.max(my + 5 * size, 82 * size) - by;
    return [dx, dy, Math.hypot(dx, dy)];
  }
  const top = (v, dist) => Math.max(v * size, Math.min(dist * 2.4, 2200)); // càng xa chạy càng nhanh
  function start(name, t) { pet.state = name; pet.t0 = t; actionEnd = t + ACTIONS[name]; }

  function step(dt, t) {
    if (stepScroll(dt, t)) return;
    const idle = t - lastMove, doing = (...names) => t < actionEnd && names.includes(pet.state);
    if (doing('brake') && idle < .07) actionEnd = 0; // chuột đi tiếp thì thôi phanh
    if (t >= actionEnd && !pending) {
      if ((pet.state === 'sleep' || pet.cur.sleep > .7) && idle < .16) { start('stretch', t); meow(); }
      else if (pendingDizzy) { start('dizzy', t); brakePending = false; }
    }
    pendingDizzy = false; // không để dành, tránh chóng mặt bất ngờ sau một động tác khác
    if (!doing('roll', 'dizzy', 'stretch', 'brake')) aim(98, 15);
    const [dx, dy, dist] = gap();
    if (doing('roll') && dist > 120 * size) actionEnd = 0;
    if (pending && dist < 9 * size) { // tới sát chấm rồi mới vồ hoặc lăn
      start(pending, t); lastMove = t; forget();
      if (pending === 'swat') pet.smug = t + 2.6;
      pending = null;
    }
    if (t - recentFast > 3 || idle > 3) brakePending = false;
    // Phanh khi đích đã gần, không đứng khựng ở giữa màn hình.
    if (t >= actionEnd && !pending && brakePending && idle > .11 && idle < 2.5 && dist < 36 * size && ['walk', 'sneak'].includes(pet.state)) {
      start('brake', t); brakePending = false;
    }
    const low = pet.state === 'sneak';
    const slow = !pending && slowSince > 0 && t - slowSince > (low ? .08 : .28) && idle < (low ? .25 : .18) && speed < (low ? 180 : 155) && dist < (low ? 132 : 110) * size;
    const chasing = dist > (slow ? 1.4 : 4.5) * size, pounce = doing('swat');
    if (t >= actionEnd) pet.set(slow ? 'sneak' : chasing ? 'walk' : idle > 6 ? 'sleep' : idle > 1 ? 'sit' : 'stand', t);
    let go = 0;
    if (!doing('roll', 'dizzy', 'stretch') && dist > .1) {
      const waking = pet.cur.sleep > .28 || pet.cur.roll > .35, braking = doing('brake');
      const max = pending ? Math.max(1500 * size, dist * 5) : pounce ? 900 * size : braking ? 110 * size : waking ? 115 * size : lerp(top(320, dist), 105 * size, ease(pet.cur.sneak));
      const stop = chasing || pounce || slow ? 0 : Math.min(2 * size, dist);
      go = Math.min(Math.max(0, dist - stop) * (1 - Math.exp(-dt * (pending || pounce ? 13 : braking ? 9 : 7))), max * dt);
      bx += dx / dist * go; by += dy / dist * go;
    }
    const hx = (mx - (bx - 18 * size * face)) * face, hy = my - (by - 34 * size), h = Math.max(Math.hypot(hx, hy), 1);
    pet.lookX = hx / h; pet.lookY = hy / h;
    pet.update(dt, t, Math.min(go / size * lerp(.225, .43, ease(pet.cur.sneak)), dt * 30));
  }

  return {
    pet, step, move, wheel, voice: meow,
    half: 104, up: 122, down: 16, mid: MID, // tấm vẽ: nửa ngang, trên, dưới; mid = lệch từ gốc hình tới tâm thân
    config(c) { setColor(c.color); setFlower(c.flower); },
    start() { bx = mx + (DOT + MID) * size; by = Math.max(my + 5 * size, 82 * size); },
    stop() { pending = null; forget(); speed = slowSince = 0; resetScroll(now()); },
    shift() { samples = []; seen.t = -Infinity; }, // sang màn hình khác: toạ độ nhảy, không tính là rê nhanh
    click(twice) {
      if (scroll.on) return;
      lastMove = now(); if (!twice) actionEnd = 0; pending = twice ? 'roll' : 'swat';
    },
    fps: t => pet.state === 'sleep' && pet.cur.sleep > .97 ? 15 : pet.state === 'sit' && t - pet.t0 > 1 ? 30 : 60,
    get pending() { return pending; },
  };
})();
