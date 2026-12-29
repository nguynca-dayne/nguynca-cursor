// Tạo file .cur 32-bit khử răng cưa, điểm click nằm đúng tâm: chấm tròn của mèo và bong bóng của cá.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cover = (d, r) => Math.max(0, Math.min(1, r - d + 0.5));

function cursorFile(outer, pixel) { // pixel(x, y) tính từ tâm, trả về [r, g, b, độ đục 0..1]
  const n = Math.max(32, Math.ceil((outer * 2 + 3) / 16) * 16), mid = n / 2, xor = Buffer.alloc(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = ((n - 1 - y) * n + x) * 4, p = pixel(x - mid, y - mid); // ảnh BMP xếp từ dưới lên
    for (let c = 0; c < 3; c++) xor[o + c] = Math.round(p[2 - c]);
    xor[o + 3] = Math.round(p[3] * 255);
  }
  const mask = Buffer.alloc(Math.ceil(n / 32) * 4 * n);
  const dib = Buffer.alloc(40);
  dib.writeUInt32LE(40, 0); dib.writeInt32LE(n, 4); dib.writeInt32LE(n * 2, 8);
  dib.writeUInt16LE(1, 12); dib.writeUInt16LE(32, 14); dib.writeUInt32LE(xor.length + mask.length, 20);
  const head = Buffer.alloc(22);
  head.writeUInt16LE(2, 2); head.writeUInt16LE(1, 4);
  head[6] = head[7] = n & 255;
  head.writeUInt16LE(mid, 10); head.writeUInt16LE(mid, 12);
  head.writeUInt32LE(40 + xor.length + mask.length, 14); head.writeUInt32LE(22, 18);
  return { size: n, hot: mid, data: Buffer.concat([head, dib, xor, mask]) };
}

function dotCursor(scale, fur, edge) {
  const F = hex(fur), E = hex(edge);
  return cursorFile(9 * scale, (x, y) => {
    const d = Math.hypot(x, y), k = cover(d, 6.3 * scale);
    return [...E.map((e, i) => e + (F[i] - e) * k), cover(d, 9 * scale)];
  });
}
// Cùng các lớp màu với waterBubble() trong demo cá, to và đậm viền hơn một chút để dễ thấy khi làm chuột thật
function bubbleCursor(scale, ring, fill) {
  const r = 8 * scale, R = hex(ring), F = hex(fill), cos = Math.cos(.7), sin = Math.sin(.7);
  const band = (d, w) => cover(d, r + w * scale / 2) * (1 - cover(d, r - w * scale / 2));
  return cursorFile(r + 1.8 * scale, (x, y) => {
    const d = Math.hypot(x, y), hx = x + r * .26, hy = y + r * .35;
    const shine = Math.hypot((hx * cos - hy * sin) / (r * .22), (hx * sin + hy * cos) / (r * .14));
    let c = [0, 0, 0], a = 0;
    for (const [rgb, k] of [[[255, 255, 255], cover(d, r) * .58], [[255, 255, 255], band(d, 3.6)], [F, cover(d, r) * .55], [R, band(d, 1.8)],
      [[255, 255, 255], Math.max(0, Math.min(1, (1 - shine) * r * .16 + .5)) * .93]]) {
      const out = k + a * (1 - k);
      if (out) c = c.map((v, i) => (rgb[i] * k + v * a * (1 - k)) / out);
      a = out;
    }
    return [...c, a];
  });
}
module.exports = { dotCursor, bubbleCursor };
