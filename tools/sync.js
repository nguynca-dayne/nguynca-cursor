// Lấy phần vẽ của từng con từ trang demo để demo và app luôn dùng chung một hình.
// Mỗi con được bọc riêng nên tên biến giữa các con không đụng nhau.
const fs = require('node:fs'), path = require('node:path');
const SHAPES = [
  { demo: 'cat-demo.html', out: 'cat-shape.js', name: 'CatArt', from: '// Hệ toạ độ mèo', to: '// ---------- Mèo theo chuột',
    gives: 'Cat, DOT, MID, TAU, HEAD, ACTIONS, ROLL, lerp, ease, circleGesture, playMeow, setColor(name) { color = COLORS[name]; }, setFlower(on) { flower = on; }' },
  { demo: 'fish-demo.html', out: 'fish-shape.js', name: 'FishArt', from: '// Hệ toạ độ: cá', to: '// --- Cá theo chuột',
    gives: 'Fish, DUR, OFFSET, WAVE_TTL, clamp, ease, drawRipple, artReady, setColor(name) { color = COLORS[name]; return artReady.then(() => { currentFrames = makePalette(name); }); }' },
];
function build(s) {
  const demo = fs.readFileSync(path.join(__dirname, '../demo', s.demo), 'utf8').replace(/\r\n/g, '\n');
  const from = demo.indexOf(s.from), to = demo.indexOf(s.to);
  if (from < 0 || to < from) throw new Error('Không tìm thấy phần vẽ trong ' + s.demo);
  return `// TỰ SINH từ demo/${s.demo} bằng "npm run sync". Sửa dáng ở demo, đừng sửa ở đây.\n`
    + `const ${s.name} = (() => {\n${demo.slice(from, to).trimEnd()}\nreturn { ${s.gives} };\n})();\n`;
}
const target = s => path.join(__dirname, '../renderer', s.out);
if (require.main === module) for (const s of SHAPES) { fs.writeFileSync(target(s), build(s)); console.log('Đã cập nhật renderer/' + s.out); }
module.exports = { SHAPES, build, target };
