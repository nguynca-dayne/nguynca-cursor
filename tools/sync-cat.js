// Lấy phần vẽ mèo từ demo/cat-demo.html để demo và app luôn dùng chung một hình.
const fs = require('node:fs'), path = require('node:path');
const demo = fs.readFileSync(path.join(__dirname, '../demo/cat-demo.html'), 'utf8').replace(/\r\n/g, '\n');
const from = demo.indexOf('// Hệ toạ độ mèo'), to = demo.indexOf('// ---------- Mèo theo chuột');
if (from < 0 || to < from) throw new Error('Không tìm thấy phần vẽ mèo trong cat-demo.html');
fs.writeFileSync(path.join(__dirname, '../renderer/cat-shape.js'),
  '// TỰ SINH từ demo/cat-demo.html bằng "npm run sync-cat". Sửa dáng ở demo, đừng sửa ở đây.\n' + demo.slice(from, to));
console.log('Đã cập nhật renderer/cat-shape.js');
