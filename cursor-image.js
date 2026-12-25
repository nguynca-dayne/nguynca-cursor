// Tạo file .cur 32-bit: chấm tròn khử răng cưa, điểm click nằm đúng tâm.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

function dotCursor(fur, edge, scale) {
  const outer = 9 * scale, inner = 6.3 * scale;
  const n = Math.max(32, Math.ceil((outer * 2 + 3) / 16) * 16), mid = n / 2;
  const F = hex(fur), E = hex(edge), xor = Buffer.alloc(n * n * 4);
  const cover = (d, r) => Math.max(0, Math.min(1, r - d + 0.5));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x - mid, y - mid), a = cover(d, outer), k = cover(d, inner);
    const o = ((n - 1 - y) * n + x) * 4; // ảnh BMP xếp từ dưới lên
    for (let c = 0; c < 3; c++) xor[o + c] = Math.round(E[2 - c] + (F[2 - c] - E[2 - c]) * k);
    xor[o + 3] = Math.round(a * 255);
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
module.exports = { dotCursor };
