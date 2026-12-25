// TỰ SINH từ demo/cat-demo.html bằng "npm run sync". Sửa dáng ở demo, đừng sửa ở đây.
const CatArt = (() => {
// Hệ toạ độ mèo: quay mặt sang trái, mặt đất y=0, chân trước ở (0,0), chấm tròn ở (-DOT,-5).
const DOT = 15, MID = 35;
const COLORS = {
  'Đen':  { fur:'#0f0d0e', far:'#0f0d0e', edge:'#ffffff', line:'rgba(255,255,255,.1)', ear:'#0f0d0e', eye:'#f3bd84', pupil:'#0f0d0e', mouth:'#ffffff', whisker:'#0f0d0e' },
  'Xám':  { fur:'#9aa3ac', far:'#868f98', edge:'#ffffff', line:'rgba(30,38,46,.22)', ear:'#f0c0bd', eye:'#fdf3d2', pupil:'#1d2124', mouth:'#33393e', whisker:'#5b646c', stripe:'#727b84' },
  'Cam':  { fur:'#f6ae5e', far:'#e89a45', edge:'#ffffff', line:'rgba(130,60,5,.25)', ear:'#fdd6bd', eye:'#fffaea', pupil:'#2c1a0e', mouth:'#6b3410', whisker:'#a75c1c', stripe:'#d98431' },
  'Trắng':{ fur:'#fffdf8', far:'#f1ece2', edge:'#26282a', line:'rgba(50,50,50,.2)', ear:'#f9cdca', eye:'#a9d8ee', pupil:'#17191b', mouth:'#26282a', whisker:'#26282a' },
};
let color = COLORS['Đen'], flower = true;

// s=vai c=bụng h=hông d=đầu a,b=chân trước e,f=chân sau t0..t3=đuôi
const base = { sx:24,sy:-24,sr:13.5, cx:38,cy:-25,cr:15, hx:50,hy:-25,hr:15, dx:16,dy:-39,tilt:0,
  ax:16,ay:0, bx:27,by:0, ex:46,ey:0, fx:57,fy:0,
  t0x:60,t0y:-30, t1x:73,t1y:-31, t2x:69,t2y:-45, t3x:76,t3y:-54, eye:1, sleep:0, roll:0 };
const POSES = {
  stand: base,
  walk: base,
  swat: { ...base, sx:21,sy:-18, cy:-23,cr:16, hx:51, dx:18,dy:-37, tilt:-.05, ax:4,bx:19, t3x:80,t3y:-56 },
  sit:  { ...base, sx:23,sy:-26,sr:17, cx:29,cy:-21,cr:20.5, hx:34,hy:-18,hr:18.5, dx:19,dy:-41, ax:12,bx:25, ex:42,fx:44,
          t0x:47,t0y:-9, t1x:60,t1y:-3, t2x:68,t2y:-5, t3x:69,t3y:-17 },
  // Nằm sấp cuộn người: chân sau thu vào bụng, cằm sát hai chân trước; đuôi chỉ có một lớp hình.
  sleep:{ ...base, sx:28,sy:-15,sr:14, cx:41,cy:-18,cr:17.5, hx:51,hy:-17,hr:17,
          dx:17,dy:-22.5, tilt:-.07, ax:6,ay:0, bx:25,by:0, ex:46,ey:-4, fx:51,fy:-5,
          t0x:59,t0y:-20, t1x:79,t1y:-17, t2x:73,t2y:2, t3x:48,t3y:-7, eye:0, sleep:1 },
  // Các dáng trung gian giữ nguyên đầu, nét cắt sticker và tỷ lệ gốc.
  crouch:{ ...base, sx:23,sy:-18,sr:14, cx:37,cy:-18,cr:17, hx:49,hy:-17,hr:16,
          dx:16,dy:-28, tilt:-.09, ax:10,bx:24,ex:45,fx:56,
          t0x:61,t0y:-21,t1x:75,t1y:-18,t2x:74,t2y:-13,t3x:78,t3y:-22 },
  side:{ ...base, sx:27,sy:-15,sr:15, cx:40,cy:-16,cr:17, hx:52,hy:-15,hr:15,
          dx:12,dy:-23,tilt:-.25,ax:25,ay:-10,bx:36,by:-13,ex:61,ey:-12,fx:68,fy:-7,
          t0x:62,t0y:-12,t1x:77,t1y:-9,t2x:81,t2y:-7,t3x:82,t3y:-13,roll:.28 },
  roll: { ...base, sx:28,sy:-17,sr:16, cx:42,cy:-17,cr:17.2, hx:54,hy:-16,hr:15.5,
          dx:11,dy:-24,tilt:-.48,ax:44,ay:-23,bx:57,by:-23,ex:64,ey:-33,fx:76,fy:-21,
          t0x:60,t0y:-10,t1x:78,t1y:-4,t2x:85,t2y:-4,t3x:84,t3y:-12,roll:1 },
};
const ROLL_DURATION = 2.85;
const ease = u => { u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); };
function mixPose(a,b,u) {
  const q={}; for(const key in base) q[key]=a[key]+(b[key]-a[key])*u; return q;
}
function rollPose(w) {
  const keys=[[0,POSES.stand],[.3,POSES.crouch],[.63,POSES.side],[.98,POSES.roll],
    [1.95,POSES.roll],[2.24,POSES.side],[2.48,POSES.crouch],[2.75,POSES.stand]];
  for(let i=1;i<keys.length;i++) {
    if(w<=keys[i][0]) return mixPose(keys[i-1][1],keys[i][1],ease((w-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));
  }
  return POSES.stand;
}
const HEAD = new Path2D('M-28 4C-29-4-27-10-24-14.5C-24.5-20-24-26-22-28.5C-20-30-14-24.5-9.5-20.5C-4-22 5-22 10.5-20.5C15-24.5 21-30 23-28.5C25-26 25.5-20 25-14.5C28-10 30-4 29 4C28 15.5 15 20 .5 20C-14 20-27 15.5-28 4Z');
const EARS = new Path2D('M-21-17C-21.6-21-21.3-24-20.5-25.5C-18-24-15.5-21.5-13.5-19.5C-16-19-19-18-21-17ZM22-17C22.6-21 22.3-24 21.5-25.5C19-24 16.5-21.5 14.5-19.5C17-19 20-18 22-17Z');

const bez = (p, u) => { const v = 1 - u, n = p.length;
  const w = n === 3 ? [v*v, 2*u*v, u*u] : [v*v*v, 3*u*v*v, 3*u*u*v, u*u*u];
  return [0, 1].map(i => p.reduce((s, q, j) => s + q[i] * w[j], 0)); };
// Dải thuôn: đường cong có độ dày thay đổi, hai đầu bo tròn
function ribbon(g, pts, r0, r1, r2, e = 0) {
  const N = 26;
  g.beginPath();
  let last;
  for (let i = 0; i <= N; i++) {
    const u = i / N, [x, y] = bez(pts, u), r = (r0*(1-u)*(1-u) + 2*r1*u*(1-u) + r2*u*u) + e;
    g.moveTo(x + r, y); g.arc(x, y, r, 0, 7);
    if (last) { // nối hai hình tròn liền nhau cho mép mịn
      const a = Math.atan2(y - last[1], x - last[0]) + Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      g.moveTo(last[0] - c*last[2], last[1] - s*last[2]); g.lineTo(x - c*r, y - s*r); g.lineTo(x + c*r, y + s*r); g.lineTo(last[0] + c*last[2], last[1] + s*last[2]); g.closePath();
    }
    last = [x, y, r];
  }
  g.fill();
}
function starPath(g, x, y, r, rot = 0) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath();
}

class Cat {
  constructor(state) {
    this.state=state; this.cur={...(state==='roll'?POSES.stand:POSES[state])};
    this.phase=0; this.t0=-9; this.blink=0; this.lookX=-.7; this.lookY=.5; this.smug=0;
    this.gait=state==='walk'?1:0; this.speed=0; this.time=0; this.turn=0;
  }
  set(state,t) { if(state!==this.state) { this.state=state; this.t0=t; } }
  update(dt,t,stride) {
    const w=t-this.t0, k=1-Math.exp(-dt*(this.state==='sleep'?7:this.state==='roll'?19:14));
    const p=this.state==='roll'?rollPose(w):POSES[this.state];
    for(const key in p) this.cur[key]+=(p[key]-this.cur[key])*k;
    // Tăng/giảm biên độ bước từ từ, không đóng băng ở dáng chân đang nhấc.
    const moving=this.state==='walk';
    this.gait+=(Number(moving)-this.gait)*(1-Math.exp(-dt*(moving?10:15)));
    this.speed+=(Math.min(1,stride/Math.max(dt,.001)/28)-this.speed)*(1-Math.exp(-dt*9));
    if(moving) this.phase=(this.phase+stride)%(Math.PI*2);
    else if(this.gait>.01) this.phase=(this.phase+dt*6)%(Math.PI*2);
    this.turn*=Math.exp(-dt*13);
    this.time=t;
    this.blink=(t%3.7)<.12?1:0;
  }
  frame() { // cộng chuyển động lên tư thế gốc
    const c = { ...this.cur }, t = this.time, w = t - this.t0;
    this.hit = 0;
    c.jelly=1; c.rock=0;
    // Giữ dáng ổn định khi ngồi/ngủ; chỉ nhún nhẹ khi bắt đầu chuyển sang bước đi.
    if(this.state==='walk') c.jelly=1-.035*Math.exp(-Math.max(0,w)*7);
    if(this.gait>.01 && c.roll<.1 && c.sleep<.15) {
      // Mèo bước bốn nhịp: chân sau rồi chân trước cùng phía; phía đối diện lệch nửa chu kỳ.
      // Chân chống đất đi ngược chiều thân; pha vung chân có cung elip nhẹ và tiếp đất êm.
      const amp=this.gait, A=(7.5+2.5*this.speed)*amp, stance=.64;
      const step=(n,off)=>{
        const p=((this.phase/(Math.PI*2)+off)%1+1)%1;
        if(p<stance) c[n+'x']+=(-1+2*p/stance)*A;
        else {
          const q=(p-stance)/(1-stance), theta=q*Math.PI;
          c[n+'x']+=A*Math.cos(theta);
          c[n+'y']-=Math.sin(theta)*(4.5+2*this.speed)*amp;
        }
      };
      step('e',0); step('a',-.17); step('f',.5); step('b',.33);
      const bob=Math.sin(this.phase*2)*.95*amp;
      for(const n of ['s','c','h','t0']) c[n+'y']+=bob;
      c.dy+=Math.sin(this.phase*2-.7)*1.1*amp;
      c.tilt+=Math.sin(this.phase)*.018*amp;
      c.t3x+=Math.sin(this.phase-.8)*2.8*amp;
    }
    if (this.state === 'swat') {
      const u = Math.min(w / .34, 1);
      const lift = u < .45 ? Math.sin(u / .45 * Math.PI / 2) : Math.max(0, 1 - (u - .45) / .22);
      const reach = u > .45 ? Math.min((u - .45) / .22, 1) * Math.max(0, 1 - Math.max(0, w - .45) / .15) : 0;
      c.ax -= lift * 20 + reach * 17; c.ay -= lift * 27 + reach * 7;
      c.dy += reach * 3 - lift * 2; c.dx += lift * 3 - reach * 3; c.tilt += lift * .08 - reach * .06;
      if (u > .67 && w < .75) this.hit = (w - .23) / .52;
      c.t3x += Math.sin(t * 20) * 4;
    } else if (this.state === 'roll') {
      // Nằm ngửa, ôm sao và đung đưa nhẹ; chân sau co/duỗi so le, không vẽ thêm chân giả.
      const s=Math.sin(w*8)*c.roll, r=Math.cos(w*8)*c.roll;
      c.ex+=r*1.8; c.ey-=s*2; c.fx-=s*2; c.fy+=r*1.8;
      c.tilt+=s*.045; c.t3y+=r*1.8; c.rock=s*.06;
    } else if (this.state === 'sleep') {
      // Nhịp thở ở lưng, cằm và chân vẫn chạm đất.
      const breath=Math.sin(w*2.05)*c.sleep;
      c.cy-=breath*.55; c.hy-=breath*.38; c.cr+=breath*.4;
      c.t3x+=Math.sin(w*1.5)*.55*c.sleep;
    } else if (this.state !== 'walk') {
      c.t3x+=Math.sin(t*2.2)*3; c.t2x+=Math.sin(t*2.2-.8)*1.6;
      c.tilt+=Math.sin(t*1.1)*.018;
    }
    if(this.turn>.02 && c.roll<.1 && c.sleep<.1) {
      c.dy+=this.turn*1.4; c.tilt-=this.turn*.05; c.t3x-=this.turn*2;
    }
    return c;
  }
  draw(g, x, y, scale, face = 1) {
    const c = this.frame();
    g.save(); g.translate(x, y); g.scale(scale * face, scale);
    g.lineCap = g.lineJoin = 'round';
    g.fillStyle = 'rgba(20,35,28,.15)';
    g.beginPath(); g.ellipse((c.sx + c.hx) / 2, 3, 37, 5, 0, 0, 7); g.fill();

    g.save();
    g.translate(MID,0); g.scale(1/c.jelly,c.jelly); g.translate(-MID,0);
    // Lăn quanh điểm tì của lưng, bám mặt đất; không xoay cả bóng đổ.
    if(c.rock) { g.translate(44,-4-Math.abs(c.rock)*8); g.rotate(c.rock); g.translate(-44,4); }
    this.shape(g,c,3.9,'rgba(60,70,64,.35)'); // đường cắt sticker mảnh
    this.shape(g,c,3.2,color.edge);
    this.shape(g,c,0);
    this.head(g,c);
    if(c.sleep>.55) this.sleepDetail(g,c);
    if(c.roll>.55) this.hug(g,c);
    g.restore();

    if (this.hit) this.doodles(g);
    g.restore();
    if (this.state === 'sleep' && this.time - this.t0 > .6) this.zzz(g, x, y, scale, face);
    if (this.say > this.time) this.bubble(g, x, y, scale, face, c);
  }
  leg(g, x, y, fx, fy, r, e) { // chân cụt mập
    ribbon(g, [[x,y],[(x*.4+fx*.6),(y+fy)/2],[fx, fy-5.4]], r, r, 5.8, e);
    g.beginPath(); g.ellipse(fx - .8, fy - 4.6, 6.6 + e, 4.9 + e, 0, 0, 7); g.fill();
  }
  shape(g, c, e, outline) { // có outline = lớp viền, không có = màu lông
    const near = outline || color.fur, far = outline || color.far;
    g.fillStyle = near;
    ribbon(g, [[c.t0x,c.t0y],[c.t1x,c.t1y],[c.t2x,c.t2y],[c.t3x,c.t3y]], 7, 6.2, 6.2, e);
    g.fillStyle = far;
    this.leg(g, c.sx + 2, c.sy + 6, c.bx, c.by, 6.5, e);
    this.leg(g, c.hx + 3, c.hy + 6, c.fx, c.fy, 7, e);
    g.fillStyle = near;
    // thân đi qua đúng ba điểm vai, bụng, hông
    const spine = [[c.sx,c.sy],[2*c.cx-(c.sx+c.hx)/2, 2*c.cy-(c.sy+c.hy)/2],[c.hx,c.hy]], rm = 2*c.cr-(c.sr+c.hr)/2;
    ribbon(g, spine, c.sr, rm, c.hr, e);
    ribbon(g, [[c.sx,c.sy],[c.sx,(c.sy+c.dy)/2],[c.dx+2,c.dy+3]], c.sr, 17, 15, e);
    this.leg(g, c.hx - 5, c.hy + 6, c.ex, c.ey, 7, e);
    this.leg(g, c.sx - 3, c.sy + 5, c.ax, c.ay, 6.5, e);
    // Trên dáng ngủ, phần đuôi nằm trước hông; lớp màu không thêm viền trắng vào giữa thân.
    if(c.sleep>.01 && !outline) {
      g.save(); g.globalAlpha=c.sleep; g.fillStyle=color.fur;
      ribbon(g,[[c.t0x,c.t0y],[c.t1x,c.t1y],[c.t2x,c.t2y],[c.t3x,c.t3y]],7,6.2,6.2);
      g.restore();
    }
    if (!outline && color.stripe && c.roll < .6) { // vằn trên lưng
      g.strokeStyle = color.stripe; g.lineWidth = 3.4;
      for (const u of [.62, .8, .97]) {
        const [x, y] = bez(spine, u), r = c.sr*(1-u)*(1-u) + 2*rm*u*(1-u) + c.hr*u*u, a = (u - .5) * 1.5;
        g.beginPath(); g.moveTo(x + Math.sin(a) * (r - 2.5), y - Math.cos(a) * (r - 2.5)); g.lineTo(x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8)); g.stroke();
      }
    }
    g.save(); g.translate(c.dx, c.dy); g.rotate(c.tilt);
    if (flower) this.flower(g, e, outline);
    // râu: chìa ra ngoài má
    g.strokeStyle = outline || color.whisker; g.lineWidth = 2 + (color.edge === '#ffffff' ? e * 1.5 : 0);
    for (const [x1, y1, x2, y2] of [[-25,5,-34,3],[-25,10,-33,11],[26,5,35,3],[26,10,34,11]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.fillStyle = near; g.fill(HEAD);
    if (e) { g.strokeStyle = near; g.lineWidth = e * 2; g.stroke(HEAD); }
    g.restore();
  }
  flower(g, e, outline) {
    g.save(); g.translate(1, -20); g.rotate(Math.sin(this.time * 2.6) * .12);
    g.strokeStyle = outline || '#5c8f63'; g.lineWidth = 1.8 + e * 2;
    g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-1, -5, 1, -10); g.stroke();
    g.fillStyle = outline || '#86b58a';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 4.4, -3, 4.6 + e, 2.2 + e, s * -.6, 0, 7); g.fill(); }
    g.fillStyle = outline || '#f2a79d';
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 - 1.57; g.beginPath(); g.arc(1 + Math.cos(a) * 3.7, -13 + Math.sin(a) * 3.7, 3.1 + e, 0, 7); g.fill(); }
    if (!outline) { g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(1, -13, 1.9, 0, 7); g.fill(); }
    g.restore();
  }
  hug(g,c) { // đệm chân gắn đúng vào đầu chân đang vẽ; sao nằm giữa hai chân trước
    const alpha=ease((c.roll-.55)/.38);
    g.save(); g.globalAlpha=alpha;
    for(const n of ['f','e']) {
      const x=c[n+'x']-.8, y=c[n+'y']-4.6;
      g.save(); g.translate(x,y); g.rotate(n==='e'?.14:.32);
      g.fillStyle='#f2a79d';
      g.beginPath(); g.ellipse(0,1.1,3.6,2.65,0,0,7); g.fill();
      for(const [i,j] of [[-3.3,-1.9],[0,-3],[3.3,-1.9]]) {
        g.beginPath(); g.arc(i,j,1.25,0,7); g.fill();
      }
      g.restore();
    }
    const x=(c.ax+c.bx)/2, y=(c.ay+c.by)/2-10, r=11.4, rot=.12+c.rock*1.3;
    g.strokeStyle=color.edge; g.lineWidth=5; starPath(g,x,y,r,rot); g.stroke();
    g.strokeStyle=g.fillStyle='#ffd873'; g.lineWidth=2.5; g.stroke(); g.fill();
    // Chân trước đã có hình và viền thuộc silhouette. Chỉ vẽ nét ngón nhỏ ngay trên đầu chân.
    g.strokeStyle=color.line; g.lineWidth=1.25;
    for(const n of ['b','a']) {
      const px=c[n+'x']-.8, py=c[n+'y']-4.6;
      g.fillStyle=color.fur; g.beginPath(); g.ellipse(px,py,5.6,4.4,-.1,0,7);g.fill();
      g.beginPath();g.moveTo(px-1.8,py+2);g.lineTo(px-1.8,py+3.4);g.stroke();
    }
    g.restore();
  }
  sleepDetail(g,c) {
    // Một đường cong mờ diễn tả đuôi cuộn, không bao thêm đường viền như chân/bộ phận rời.
    g.save(); g.globalAlpha=ease((c.sleep-.55)/.4);g.strokeStyle=color.line;g.lineWidth=1.35;
    const x=c.t3x,y=c.t3y;
    g.beginPath();g.moveTo(c.t0x+4,c.t0y+1);g.bezierCurveTo(x+20,y-7,x+15,y-2,x+3,y-4.8);g.quadraticCurveTo(x-1,y-5.5,x-2,y-4);g.stroke();
    // Chỉ nét ngón chân trên chân đã có trong silhouette.
    g.beginPath();g.moveTo(c.ax-2,-2.1);g.lineTo(c.ax-2,-.2);g.moveTo(c.bx-2,-2.1);g.lineTo(c.bx-2,-.2);g.stroke();
    g.restore();
  }
  head(g, c) {
    g.save(); g.translate(c.dx, c.dy); g.rotate(c.tilt);
    if(c.roll>.1 || c.sleep>.1) { g.fillStyle=color.fur; g.fill(HEAD); }
    g.lineWidth = 1.3; g.strokeStyle = color.line; g.stroke(HEAD);
    g.fillStyle = color.ear; g.fill(EARS);
    if (color.stripe) {
      g.strokeStyle = color.stripe; g.lineWidth = 3;
      for (const [x, l] of [[-6, 3.5], [.5, 6], [7, 3.5]]) { g.beginPath(); g.moveTo(x, -17.5); g.lineTo(x, -17.5 + l); g.stroke(); }
    }
    const lx=this.lookX*1.8*(1-c.sleep), ly=this.lookY*1.2*(1-c.sleep),
      smug=this.smug>this.time && this.state!=='swat' && c.sleep<.12 && c.roll<.3;
    g.fillStyle = 'rgba(245,140,140,.62)';
    for (const x of [-21, 22]) { g.beginPath(); g.ellipse(x, 11.5, 4.2, 2.5, 0, 0, 7); g.fill(); }
    for (const s of [-1, 1]) {
      const x = .5 + s * 12.5 + lx, y = 1 + ly, dark = color.fur === '#0f0d0e' ? color.eye : color.pupil;
      if (this.blink || c.eye < .24) {
        g.strokeStyle = dark; g.lineWidth = 2.2;
        g.beginPath(); g.arc(x, y - 1, 5.6, .35, Math.PI - .35); g.stroke();
      } else if (smug) { // mặt đắc ý: mắt lim dim
        g.save(); g.translate(x, y - 1); g.rotate(s * .16);
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 7.2, 5, 0, 0, Math.PI); g.fill();
        g.fillStyle = color.pupil; g.beginPath(); g.ellipse(-1.5, 0, 2.8, 3.4, 0, 0, Math.PI); g.fill();
        g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(-7.6, 0); g.lineTo(7.6, 0); g.stroke();
        g.restore();
      } else {
        g.fillStyle = color.pupil; g.strokeStyle = color.eye; g.lineWidth = 2;
        g.beginPath(); g.ellipse(x, y, 8, 8.6 * c.eye, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(x + lx * .9 + 1, y - 3 + ly * .8, 2.7, 0, 7); g.fill();
        g.beginPath(); g.arc(x + lx * .9 - 2.6, y + 3 + ly * .8, 1.1, 0, 7); g.fill();
      }
    }
    g.strokeStyle = color.mouth; g.lineWidth = 1.5; // miệng ω
    const mxx = .5 + lx, my0 = 11 + ly * .6;
    g.beginPath(); g.moveTo(mxx - 5, my0); g.quadraticCurveTo(mxx - 3, my0 + 3.6, mxx, my0 + .2); g.quadraticCurveTo(mxx + 3, my0 + 3.6, mxx + 5, my0); g.stroke();
    g.restore();
  }
  doodles(g) { // sao và dấu cộng vẽ tay văng ra khi vồ trúng
    const h = this.hit, d = 14 + (1 - (1 - h) * (1 - h)) * 16;
    g.globalAlpha = Math.min(1, (1 - h) * 2.5); g.lineWidth = 1.8; g.strokeStyle = '#1b1a1a';
    [2.6, 3.4, 4.2].forEach((a, i) => {
      const x = Math.cos(a) * d - DOT, y = Math.sin(a) * d - 5;
      if (i === 1) { g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.moveTo(x, y - 3); g.lineTo(x, y + 3); g.stroke(); }
      else { starPath(g, x, y, 4.6, h * 2 + i); g.fillStyle = '#ffe08a'; g.fill(); g.stroke(); }
    });
  }
  zzz(g, x, y, s, f) {
    g.save(); g.fillStyle = '#55655d'; g.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const u = (this.time * .35 + i / 3) % 1;
      g.globalAlpha = Math.sin(u * Math.PI); g.font = `700 ${(9 + u * 8) * s}px "Segoe UI",sans-serif`;
      g.fillText('z', x + f * s * (2 - u * 14 + Math.sin(u * 6) * 3), y - s * (56 + u * 34));
    }
    g.restore();
  }
  bubble(g, x, y, s, f, c) {
    g.save(); g.font = `700 ${13 * s}px "Segoe UI",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const bx = x + f * s * (c.dx - 34), by = y + s * (c.dy - 30), w = 48 * s, h = 24 * s;
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(bx - w / 2, by - h / 2, w, h, h / 2); g.fill();
    g.fillStyle = '#1d2a24'; g.fillText('Meo!', bx, by); g.restore();
  }
}
return { Cat, DOT, MID, HEAD, ROLL_DURATION, setColor(name) { color = COLORS[name]; }, setFlower(on) { flower = on; } };
})();
