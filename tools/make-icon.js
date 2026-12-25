// Vẽ biểu tượng từ chính hình mèo: assets/icon.png và assets/icon.ico
const { app, BrowserWindow } = require('electron'), fs = require('node:fs'), path = require('node:path');
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false });
  await w.loadURL('data:text/html,<canvas></canvas>');
  const code = fs.readFileSync(path.join(__dirname, '../renderer/cat-shape.js'), 'utf8');
  const url = await w.webContents.executeJavaScript(`(()=>{${code};const c=document.querySelector('canvas');c.width=c.height=256;const g=c.getContext('2d');
    flower=false;const p=new Cat('sit');p.time=1;p.lookX=0;p.lookY=0;g.translate(128,146);g.scale(3.35,3.35);g.lineCap=g.lineJoin='round';
    const q={...p.cur,dx:0,dy:0,tilt:0};g.fillStyle=g.strokeStyle='#fff';g.lineWidth=7;g.stroke(HEAD);g.fillStyle=color.fur;g.fill(HEAD);p.head(g,q);return c.toDataURL()})()`);
  const png = Buffer.from(url.split(',')[1], 'base64'), head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
  head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(__dirname, '../assets/icon.png'), png);
  fs.writeFileSync(path.join(__dirname, '../assets/icon.ico'), Buffer.concat([head, png]));
  app.quit();
});
