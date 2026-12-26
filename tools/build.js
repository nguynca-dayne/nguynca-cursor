const path = require('node:path'), root = path.join(__dirname, '..');
import('@electron/packager').then(({ packager }) => packager({
  dir: root, out: process.argv[2] || path.join(root, 'dist'), overwrite: true, platform: 'win32', arch: 'x64', asar: false, prune: true,
  icon: path.join(root, 'assets/icon.ico'), ignore: [/^\/dist/, /^\/\.claude/, /^\/test/, /^\/tools/],
})).then(p => {
  const fs = require('node:fs'), dir = path.join(p[0], 'locales'); // chỉ giữ tiếng Việt và tiếng Anh
  for (const f of fs.readdirSync(dir)) if (!['vi.pak', 'en-US.pak'].includes(f)) fs.rmSync(path.join(dir, f));
  console.log(p[0]);
}, e => { console.error(e); process.exit(1); });
