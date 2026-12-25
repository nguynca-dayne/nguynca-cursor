// Vẽ biểu tượng từ chính hình các con vật: icon.png + icon.ico (mèo, cũng là biểu tượng của app) và icon-ca.png (cá)
const { app, BrowserWindow } = require('electron'), fs = require('node:fs'), path = require('node:path');
const shape = f => fs.readFileSync(path.join(__dirname, '../renderer', f), 'utf8');
const asset = f => path.join(__dirname, '../assets', f);
app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false });
  await w.loadURL('data:text/html,<canvas></canvas>');
  const draw = async code => Buffer.from((await w.webContents.executeJavaScript(`(async()=>{const c=document.createElement('canvas');c.width=c.height=256;
    const g=c.getContext('2d');g.lineCap=g.lineJoin='round';${code};return c.toDataURL()})()`)).split(',')[1], 'base64');
  const cat = await draw(`${shape('cat-shape.js')};const{Cat,HEAD,setFlower}=CatArt;
    setFlower(false);const p=new Cat('sit');p.time=1;p.lookX=0;p.lookY=0;g.translate(128,146);g.scale(3.35,3.35);
    const q={...p.cur,dx:0,dy:0,tilt:0};g.fillStyle=g.strokeStyle='#fff';g.lineWidth=7;g.stroke(HEAD);g.fillStyle='#0f0d0e';g.fill(HEAD);p.head(g,q)`);
  const fish = await draw(`${shape('fish-shape.js')};await FishArt.setColor('Xanh baby');
    const p=new FishArt.Fish('stand');p.breathe=()=>{};p.draw(g,117,130,2.25)`);
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12);
  head.writeUInt32LE(cat.length, 14); head.writeUInt32LE(22, 18);
  fs.writeFileSync(asset('icon.png'), cat);
  fs.writeFileSync(asset('icon.ico'), Buffer.concat([head, cat]));
  fs.writeFileSync(asset('icon-ca.png'), fish);
  app.quit();
});
