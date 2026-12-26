// TỰ SINH từ demo/cat-demo.html bằng "npm run sync". Sửa dáng ở demo, đừng sửa ở đây.
const CatArt = (() => {
// Hệ toạ độ mèo: quay mặt sang trái, mặt đất y=0, chân trước ở (0,0), chấm tròn ở (-DOT,-5).
const DOT = 15, MID = 35, TAU = Math.PI * 2;
const COLORS = {
  'Đen':  { fur:'#0f0d0e', far:'#0f0d0e', edge:'#ffffff', line:'#383336', seam:'#6a6265', ear:'#0f0d0e', eye:'#f3bd84', pupil:'#0f0d0e', mouth:'#ffffff', whisker:'#0f0d0e' },
  'Xám':  { fur:'#9aa3ac', far:'#868f98', edge:'#ffffff', line:'#7f8890', seam:'#66707a', ear:'#f0c0bd', eye:'#fdf3d2', pupil:'#1d2124', mouth:'#33393e', whisker:'#5b646c', stripe:'#727b84' },
  'Cam':  { fur:'#f6ae5e', far:'#e89a45', edge:'#ffffff', line:'#d99248', seam:'#bf7026', ear:'#fdd6bd', eye:'#fffaea', pupil:'#2c1a0e', mouth:'#6b3410', whisker:'#a75c1c', stripe:'#d98431' },
  'Trắng':{ fur:'#fffdf8', far:'#f1ece2', edge:'#26282a', line:'#d2cfca', seam:'#9b958c', ear:'#f9cdca', eye:'#a9d8ee', pupil:'#17191b', mouth:'#26282a', whisker:'#26282a' },
};
let color = COLORS['Đen'], flower = true;

// s=vai c=bụng h=hông d=đầu a,b=chân trước e,f=chân sau t0..t3=đuôi
const base = { sx:24,sy:-24,sr:13.5, cx:38,cy:-25,cr:15, hx:50,hy:-25,hr:15, dx:16,dy:-39,tilt:0,
  ax:16,ay:0, bx:27,by:0, ex:46,ey:0, fx:57,fy:0,
  t0x:60,t0y:-30, t1x:73,t1y:-31, t2x:69,t2y:-45, t3x:76,t3y:-54, eye:1, sleep:0, roll:0, sneak:0, brake:0, dizzy:0, stretch:0, curl:0 };
const POSES = {
  stand: base,
  walk: base,
  swat: { ...base, sx:21,sy:-18, cy:-23,cr:16, hx:51, dx:18,dy:-37, tilt:-.05, ax:4,bx:19, t3x:80,t3y:-56 },
  sit:  { ...base, sx:23,sy:-26,sr:17, cx:29,cy:-21,cr:20.5, hx:34,hy:-18,hr:18.5, dx:19,dy:-41, ax:12,bx:25, ex:42,fx:44,
          t0x:47,t0y:-9, t1x:60,t1y:-3, t2x:68,t2y:-5, t3x:69,t3y:-17 },
  // Nằm sấp cuộn người: chân sau thu vào bụng, cằm sát hai chân trước; đuôi vòng từ mông ra trước, chóp đuôi gác bên má.
  sleep:{ ...base, sx:28,sy:-15,sr:14, cx:41,cy:-18,cr:17.5, hx:51,hy:-17,hr:17,
          dx:17,dy:-22.5, tilt:-.07, ax:6,ay:0, bx:25,by:0, ex:46,ey:-4, fx:51,fy:-5,
          t0x:58,t0y:-16, t1x:93,t1y:-22, t2x:84,t2y:.5, t3x:47,t3y:-5.6, eye:0, sleep:1 },
  // Các dáng trung gian giữ nguyên đầu, nét cắt sticker và tỷ lệ gốc.
  crouch:{ ...base, sx:23,sy:-18,sr:14, cx:37,cy:-18,cr:17, hx:49,hy:-17,hr:16,
          dx:16,dy:-28, tilt:-.09, ax:10,bx:24,ex:45,fx:56,
          t0x:61,t0y:-21,t1x:75,t1y:-18,t2x:74,t2y:-13,t3x:78,t3y:-22 },
  side:{ ...base, sx:27,sy:-15,sr:15, cx:40,cy:-16,cr:17, hx:52,hy:-15,hr:15,
          dx:12,dy:-23,tilt:-.25,ax:25,ay:-10,bx:36,by:-13,ex:61,ey:-12,fx:68,fy:-7,
          t0x:62,t0y:-12,t1x:77,t1y:-9,t2x:81,t2y:-7,t3x:82,t3y:-13,roll:.28 },
  sneak:{...base,sx:22,sy:-18,sr:12.5,cx:39,cy:-20,cr:14.5,hx:52,hy:-21,hr:14,
         dx:9,dy:-29,tilt:-.09,ax:9,bx:22,ex:45,fx:60,
         t0x:64,t0y:-22,t1x:80,t1y:-21,t2x:82,t2y:-22,t3x:88,t3y:-18,sneak:1 },
  brake:{...base,sx:20,sy:-18,sr:13,cx:36,cy:-22,cr:15,hx:49,hy:-25,hr:15,
         dx:8,dy:-32,tilt:-.16,ax:-4,bx:12,ex:44,fx:57,
         t0x:60,t0y:-30,t1x:75,t1y:-31,t2x:78,t2y:-41,t3x:74,t3y:-50,brake:1 },
  dizzy:{...base,sx:24,sy:-23,cx:38,cy:-24,hx:50,hy:-24,dx:16,dy:-37,tilt:.03,
         ax:9,bx:28,ex:43,fx:62,t3x:77,t3y:-49,dizzy:1 },
  stretch:{...base,sx:18,sy:-13,sr:11.8,cx:36,cy:-22,cr:14.5,hx:53,hy:-30,hr:15,
         dx:8,dy:-27,tilt:-.12,ax:-15,bx:-1,ex:50,fx:62,
         t0x:64,t0y:-35,t1x:77,t1y:-39,t2x:74,t2y:-56,t3x:77,t3y:-60,eye:.05,stretch:1 },
  // Khom người, cúi đầu lấy đà; phần cuộn thành quả bóng do roll3d() dựng.
  scrollRoll:{...base,sx:24,sy:-18,sr:15,cx:36,cy:-19,cr:18,hx:45,hy:-18,hr:17,
    dx:15,dy:-27,ax:12,bx:24,ex:43,fx:52,
    t0x:58,t0y:-18,t1x:70,t1y:-12,t2x:70,t2y:-6,t3x:62,t3y:-6,eye:.9,curl:1},
  roll: { ...base, sx:28,sy:-17,sr:16, cx:42,cy:-17,cr:17.2, hx:54,hy:-16,hr:15.5,
          dx:11,dy:-24,tilt:-.48,ax:44,ay:-23,bx:57,by:-23,ex:64,ey:-33,fx:76,fy:-21,
          t0x:60,t0y:-10,t1x:78,t1y:-4,t2x:85,t2y:-4,t3x:84,t3y:-12,roll:1 },
};
const ROLL_DURATION = 2.85;
const ACTIONS={swat:.75,roll:ROLL_DURATION,dizzy:1.85,brake:.56,stretch:1.15};
const lerp = (a, b, u) => a + (b - a) * u;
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
function keyPose(w,keys) {
  if(w<=keys[0][0]) return keys[0][1];
  for(let i=1;i<keys.length;i++){
    if(w<=keys[i][0]) return mixPose(keys[i-1][1],keys[i][1],ease((w-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));
  }
  return keys[keys.length-1][1];
}
function actionPose(state,w) {
  if(state==='roll') return rollPose(w);
  if(state==='brake') return keyPose(w,[[0,POSES.stand],[.13,POSES.brake],[.26,POSES.brake],[.51,POSES.stand]]);
  if(state==='dizzy') return keyPose(w,[[0,POSES.stand],[.22,POSES.dizzy],[1.4,POSES.dizzy],[1.8,POSES.stand]]);
  if(state==='stretch') return keyPose(w,[[0,POSES.sleep],[.2,POSES.crouch],[.52,POSES.stretch],[.78,POSES.stretch],[1.13,POSES.stand]]);
  return POSES[state];
}
// Đường nét đầu và tai lưu thành toạ độ để tai cụp được (0 = dựng, 1 = ép sát đầu).
const outline = d => d.match(/[MCZ]|-?\d*\.?\d+/g).map(v => isNaN(v) ? v : +v);
const HEAD_LINE = outline('M-28 4C-29-4-27-10-24-14.5C-24.5-20-24-26-22-28.5C-20-30-14-24.5-9.5-20.5C-4-22 5-22 10.5-20.5C15-24.5 21-30 23-28.5C25-26 25.5-20 25-14.5C28-10 30-4 29 4C28 15.5 15 20 .5 20C-14 20-27 15.5-28 4Z');
const EARS_LINE = outline('M-21-17C-21.6-21-21.3-24-20.5-25.5C-18-24-15.5-21.5-13.5-19.5C-16-19-19-18-21-17ZM22-17C22.6-21 22.3-24 21.5-25.5C19-24 16.5-21.5 14.5-19.5C17-19 20-18 22-17Z');
const earY = (y, fold) => y < -16 ? -16 + (y + 16) * (1 - fold) : y;
function headPath(line, left = 0, right = 0) {
  let d = '', x = null;
  for (const v of line) {
    if (typeof v === 'string') { d += v; continue; }
    if (x === null) { x = v; continue; }
    d += x + ' ' + earY(v, x < 0 ? left : right) + ' '; x = null;
  }
  return new Path2D(d);
}
const HEAD = headPath(HEAD_LINE), EARS = headPath(EARS_LINE);

// ---------- Khối 3D khi cuộn tròn ----------
// x sang phải, y xuống dưới, z về phía người xem. Mèo quay chếch sang trái một góc YAW rồi lộn quanh trục ngang thân.
const YAW = .62, CY = Math.cos(YAW), SY = Math.sin(YAW);
const HX = 28, HY = 19.5, HZ = 19; // nửa rộng, nửa cao, nửa sâu của đầu
const BALL_X = 30;                 // tâm quả bóng so với chân trước
// Toạ độ theo thân (tới, lên, ngang) -> toạ độ màn hình khi chưa lộn
const bodyAxis = (f, u, l) => [CY * l - SY * f, -u, SY * l + CY * f];
// Lộn về trước: mặt cúi xuống, gáy và lưng lật ra phía người xem, rồi bụng, rồi mặt trở lại
function spin([x, y, z], C, S) {
  const l = CY * x + SY * z, f = CY * z - SY * x, u = -y;
  return bodyAxis(f * C + u * S, u * C - f * S, l);
}
// Đuôi ôm sát mặt quả bóng: một cung tròn từ mông vòng xuống bên hông rồi ra trước ngực (4 điểm điều khiển Bézier)
const BALL_TAIL = (() => {
  const R = 21, W = 2.35, h = 4 / 3 * Math.tan(W / 4), p = [-1, 0, 0], q = [0, -.5, .866], c = Math.cos(W), s = Math.sin(W);
  const on = (a, b) => [0, 1, 2].map(i => R * (p[i] * a + q[i] * b) + (i ? 0 : -5));
  return [on(1, 0), on(1, h), on(c + h * s, s - h * c), on(c, s)];
})();
function mixHex(a, b, u) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(',')})`;
}

const bez = (p, u) => { const v = 1 - u, n = p.length;
  const w = n === 3 ? [v*v, 2*u*v, u*u] : [v*v*v, 3*u*v*v, 3*u*u*v, u*u*u];
  return [0, 1].map(i => p.reduce((s, q, j) => s + q[i] * w[j], 0)); };
// Chuỗi hình tròn [x, y, bán kính] nối liền nhau thành một dải mịn, hai đầu bo tròn.
// Tô hình tròn và mảng nối riêng: gộp chung một lần tô sẽ lộ một sợi hở mảnh ở mép.
function chain(g, list, e = 0) {
  g.beginPath();
  for (const [x, y, r] of list) { g.moveTo(x + r + e, y); g.arc(x, y, r + e, 0, TAU); }
  g.fill(); g.beginPath();
  for (let i = 1; i < list.length; i++) {
    const [x0, y0, a0] = list[i - 1], [x, y, a1] = list[i], a = Math.atan2(y - y0, x - x0) + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), r0 = a0 + e, r = a1 + e;
    g.moveTo(x0 - c*r0, y0 - s*r0); g.lineTo(x - c*r, y - s*r); g.lineTo(x + c*r, y + s*r); g.lineTo(x0 + c*r0, y0 + s*r0); g.closePath();
  }
  g.fill();
}
// Dải thuôn theo đường cong, độ dày thay đổi từ r0 qua r1 đến r2
function ribbon(g, pts, r0, r1, r2, e = 0) {
  const N = 26, list = [];
  for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = bez(pts, u); list.push([x, y, r0*(1-u)*(1-u) + 2*r1*u*(1-u) + r2*u*u]); }
  chain(g, list, e);
}
function starPath(g, x, y, r, rot = 0) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath();
}

class Cat {
  constructor(state) {
    this.state=state;
    this.cur={...(state==='stretch'?POSES.sleep:['roll','brake','dizzy'].includes(state)?POSES.stand:POSES[state])};
    this.scrollAngle=0; this.phase=0; this.t0=-9; this.blink=0; this.lookX=-.7; this.lookY=.5; this.smug=0;
    this.landed=-9; this.gait=['walk','sneak'].includes(state)?1:0; this.speed=0; this.time=0; this.turn=0;
  }
  set(state,t) { if(state!==this.state) { this.state=state; this.t0=t; } }
  update(dt,t,stride) {
    const w=t-this.t0, k=1-Math.exp(-dt*(this.state==='sleep'?7:this.state==='scrollRoll'?18*Math.min(1,.3+w*7):ACTIONS[this.state]?19:14));
    const p=this.preview&&this.state==='stretch'&&w>ACTIONS.stretch+.45?POSES.sleep:actionPose(this.state,w);
    for(const key in p) this.cur[key]+=(p[key]-this.cur[key])*k;
    // Tăng/giảm biên độ bước từ từ, không đóng băng ở dáng chân đang nhấc.
    const moving=this.state==='walk'||this.state==='sneak';
    const gaitTarget=moving?(this.state==='sneak'?Math.min(1,stride/Math.max(dt,.001)/4.5):1):0;
    this.gait+=(gaitTarget-this.gait)*(1-Math.exp(-dt*(moving?10:15)));
    this.speed+=(Math.min(1,stride/Math.max(dt,.001)/28)-this.speed)*(1-Math.exp(-dt*9));
    if(moving) this.phase=(this.phase+stride)%(Math.PI*2);
    else if(this.gait>.01) this.phase=(this.phase+dt*6)%(Math.PI*2);
    this.turn*=Math.exp(-dt*13);
    this.time=t;
    const b=t%3.7; this.blink=b<.2?Math.sin(b/.2*Math.PI):0;
  }
  frame() { // cộng chuyển động lên tư thế gốc
    const c = { ...this.cur }, t = this.time, w = t - this.t0;
    this.hit = 0;
    c.jelly=1; c.rock=0;
    // Giữ dáng ổn định khi ngồi/ngủ; chỉ nhún nhẹ khi bắt đầu chuyển sang bước đi.
    if(this.state==='walk') c.jelly=1-.035*Math.exp(-Math.max(0,w)*7);
    // Vừa lăn xong đứng dậy: nhún một cái cho có trọng lượng.
    const q=t-this.landed; if(q>=0 && q<.6) c.jelly*=1-.085*Math.exp(-q*8)*Math.cos(q*19);
    if(this.state!=='scrollRoll' && this.gait>.01 && c.roll<.1 && c.sleep<.15 && c.stretch<.1 && c.brake<.2 && c.dizzy<.2) {
      // Mèo bước bốn nhịp: chân sau rồi chân trước cùng phía; phía đối diện lệch nửa chu kỳ.
      // Chân chống đất đi ngược chiều thân; pha vung chân có cung elip nhẹ và tiếp đất êm.
      const low=ease(c.sneak), amp=this.gait;
      const A=lerp(7.5+2.5*this.speed,5.1+1.05*this.speed,low)*amp, stance=lerp(.64,.77,low);
      const step=(n,off)=>{
        const p=((this.phase/TAU+off)%1+1)%1;
        if(p<stance) c[n+'x']+=(-1+2*p/stance)*A;
        else {
          const q=(p-stance)/(1-stance), theta=q*Math.PI;
          // Bước rón rén: khớp vận tốc X ở cả hai mép pha chống đất.
          // Bàn chân nhấc và đặt lại với vận tốc Y bằng 0, không bật hoặc giật khi chạm nền.
          const swing=1-2*q+Math.sin(TAU*q)/(Math.PI*stance);
          c[n+'x']+=A*lerp(Math.cos(theta),swing,low);
          c[n+'y']-=lerp(Math.sin(theta)*(4.5+2*this.speed),
            Math.sin(theta)**2*(2.8+1.4*this.speed),low)*amp;
        }
      };
      // Lệch đúng 1/4 chu kỳ khi rón rén: chỉ một bàn chân nhấc tại một thời điểm.
      step('e',0); step('a',lerp(-.17,-.25,low)); step('f',.5); step('b',lerp(.33,.25,low));
      const bob=Math.sin(this.phase*2)*.95*amp*(1-.72*low);
      const shift=Math.sin(this.phase-1.1)*.85*amp*low;
      c.sx+=shift; c.hx-=shift*.36; c.cx+=shift*.35;
      c.sy+=bob+Math.sin(this.phase*2-.6)*.23*amp*low;
      c.cy+=bob*.75; c.hy+=bob*.55; c.t0y+=bob*.55;
      c.dy+=Math.sin(this.phase*2-.7)*lerp(1.1,.32,low)*amp;
      c.dx+=shift*.55; c.tilt+=Math.sin(this.phase)*lerp(.018,.011,low)*amp;
      c.t3x+=Math.sin(this.phase-.8)*lerp(2.8,1.4,low)*amp;
      // Cùng pha với bước: áp dụng đến khi hết chuyển tiếp sang tư thế đứng.
      c.t1y+=Math.sin(this.phase-.5)*.25*amp*low;
      c.t2y+=Math.sin(this.phase-1)*.55*amp*low;
      c.t3y+=Math.sin(this.phase-1.6)*.95*amp*low;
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
    } else if (this.state==='sneak') {
      // Không thêm dao động độc lập: lưng, đầu và đuôi cùng đồng bộ với nhịp bước.
    } else if (this.state==='brake') {
      // Chân trước chống xuống, hông còn đà, đuôi vẫy để giữ thăng bằng.
      c.jelly=1-.085*c.brake; c.t3x+=Math.sin(w*17)*3.5*c.brake;
      c.tilt-=.04*c.brake;
    } else if (this.state==='dizzy') {
      const wobble=Math.sin(w*14)*c.dizzy, sway=Math.sin(w*9)*c.dizzy;
      c.dx+=wobble*2.4; c.tilt+=wobble*.16;
      c.sy+=sway*1.3; c.dy+=sway*1.1; c.t3x+=wobble*4; c.t3y+=sway*2.5;
    } else if (this.state==='stretch') {
      // Vươn dài, hạ ngực, nhấc hông và chớp mắt trước khi đứng thẳng.
      c.t3x+=Math.sin(w*12)*2*c.stretch;
    } else if (this.state === 'sleep') {
      // Nhịp thở ở lưng, cằm và chân vẫn chạm đất.
      const breath=Math.sin(w*2.05)*c.sleep;
      c.cy-=breath*.55; c.hy-=breath*.38; c.cr+=breath*.4;
      // Lâu lâu chóp đuôi nhấc lên rồi đặt xuống.
      const f=(w%5.2-3.4)/1.1, flick=f>0&&f<1 ? Math.sin(f*Math.PI)**2 : 0;
      c.t3x+=(Math.sin(w*1.5)*.5+flick*1.5)*c.sleep; c.t3y-=flick*3*c.sleep;
    } else if (this.state !== 'walk' && this.state !== 'scrollRoll') {
      c.t3x+=Math.sin(t*2.2)*3; c.t2x+=Math.sin(t*2.2-.8)*1.6;
      c.tilt+=Math.sin(t*1.1)*.018;
    }
    if(this.turn>.02 && c.roll<.1 && c.sleep<.1) {
      c.dy+=this.turn*1.4; c.tilt-=this.turn*.05; c.t3x-=this.turn*2;
    }
    if(this.state==='brake') c.earL=c.earR=.35*c.brake;
    const C=Math.cos(c.tilt), S=Math.sin(c.tilt);
    c.vx=[C,S,0]; c.vy=[-S,C,0]; c.vz=[0,0,1];
    // Thứ tự lớp ở dáng thường: chân xa, thân, chân gần, đầu.
    c.z={ b:-9, f:-9, body:0, a:8, e:8, head:16 };
    c.fold=0;
    if(c.curl>.002) this.roll3d(c);
    c.skull=c.earL||c.earR||c.fold ? headPath(HEAD_LINE,Math.max(c.fold,c.earL||0),Math.max(c.fold,c.earR||0)) : HEAD;
    c.inner=c.skull===HEAD ? EARS : headPath(EARS_LINE,Math.max(c.fold,c.earL||0),Math.max(c.fold,c.earR||0));
    return c;
  }
  // Điểm (x,y,z) trên đầu -> toạ độ mèo
  onHead(c,x,y,z=0) {
    return [0,1,2].map(i=>x*c.vx[i]+y*c.vy[i]+z*c.vz[i]+(i===0?c.dx:i===1?c.dy:0));
  }
  // Quả bóng: tính vị trí từng khối sau khi lộn, rồi hoà với dáng thường theo độ cuộn c.curl
  roll3d(c) {
    const k=c.curl, C=Math.cos(this.scrollAngle), S=Math.sin(this.scrollAngle);
    const at=(f,u,l)=>spin(bodyAxis(f,u,l),C,S);
    c.fold=.9*k*ease((1-C)*.62);
    c.tilt*=1-k; const ct=Math.cos(c.tilt), st=Math.sin(c.tilt);
    c.vx=spin([ct,st,0],C,S); c.vy=spin([-st,ct,0],C,S); c.vz=spin([0,0,1],C,S);
    const head=at(6,5,0), body={ s:[at(1,-1,0),18.5], c:[at(-5,0,0),21.5], h:[at(-9,-2,0),19.5] };
    const paws={ a:at(13,-20,8), b:at(13,-20,-8), e:at(-1,-21,10), f:at(-1,-21,-10) };
    const tail=BALL_TAIL.map(p=>at(...p));
    // Điểm thấp nhất luôn chạm đất: bóng nhấp nhô theo đúng hình khối, không xuyên nền.
    const half=Math.hypot(HX*c.vx[1],HY*c.vy[1],HZ*c.vz[1]);
    const lows=[head[1]+half,...Object.values(body).map(([p,r])=>p[1]+r),...Object.values(paws).map(p=>p[1]+5.5),
      ...[0,.33,.66,1].map(u=>bez(tail,u)[1]+5),...[-21.5,22.5].map(x=>head[1]+x*c.vx[1]+earY(-27,c.fold)*c.vy[1]+1.6)];
    const top=Math.max(...lows), y0=-(top+Math.log(lows.reduce((n,v)=>n+Math.exp(v-top),0))*.8);
    const X=(a,v)=>lerp(a,BALL_X+v[0],k), Y=(a,v)=>lerp(a,y0+v[1],k);
    c.dx=X(c.dx,head); c.dy=Y(c.dy,head);
    c.mid=[X(c.cx,body.c[0]),Y(c.cy,body.c[0])];
    c.root={};
    for(const n in paws) {
      const hip=n==='a'||n==='b', far=n==='b'||n==='f', p=paws[n];
      const near=hip?.9:.75, r=[hip?c.sx+(far?2:-3):c.hx+(far?3:-5),(hip?c.sy:c.hy)+(n==='a'?5:6)];
      c.root[n]=[X(r[0],[lerp(body.c[0][0],p[0],near)]),Y(r[1],[0,lerp(body.c[0][1],p[1],near)])];
      c[n+'x']=X(c[n+'x'],[p[0]+.8]); c[n+'y']=Y(c[n+'y'],[0,p[1]+4.6]);
      c.z[n]=lerp(c.z[n],p[2],k);
    }
    for(const n in body) { const [p,r]=body[n]; c[n+'x']=X(c[n+'x'],p); c[n+'y']=Y(c[n+'y'],p); c[n+'r']=lerp(c[n+'r'],r,k); }
    tail.forEach((p,i)=>{ c['t'+i+'x']=X(c['t'+i+'x'],p); c['t'+i+'y']=Y(c['t'+i+'y'],p); });
    c.z.body=lerp(c.z.body,body.c[0][2],k); 
    c.z.head=lerp(c.z.head,head[2]+5*Math.max(0,-S),k); // lúc mặt đang lật trở lại, đầu được ưu tiên nằm trước thân
    c.headZ=head[2]-body.c[0][2];
    c.tailZ=tail.map(p=>lerp(-20,p[2],k));
    c.ball={ at, sole:at(0,-1,0), side:at(0,0,1), toe:at(1,0,0) };
  }
  draw(g, x, y, scale, face = 1) {
    const c = this.frame();
    g.save(); g.translate(x, y); g.scale(scale * face, scale);
    g.lineCap = g.lineJoin = 'round';
    g.fillStyle='rgba(20,35,28,.15)';
    g.beginPath();g.ellipse(lerp((c.sx+c.hx)/2+4*c.sleep,BALL_X,c.curl),3,lerp(37+4*c.sleep,29,c.curl),lerp(5,4.6,c.curl),0,0,TAU);g.fill();

    g.save();
    g.translate(MID,0); g.scale(1/c.jelly,c.jelly); g.translate(-MID,0);
    // Lăn quanh điểm tì của lưng, bám mặt đất; không xoay cả bóng đổ.
    if(c.rock) { g.translate(44,-4-Math.abs(c.rock)*8); g.rotate(c.rock); g.translate(-44,4); }
    this.shape(g,c,3.9,'#adb6b0'); // đường cắt sticker mảnh, màu đặc nên đều nét
    this.shape(g,c,3.2,color.edge);
    this.fur(g,c);
    if(c.sleep>.55) this.sleepDetail(g,c);
    if(c.roll>.55) this.hug(g,c);
    g.restore();

    if (this.hit) this.doodles(g);
    if(c.dizzy>.2) this.dizzyStars(g,c);
    if(c.brake>.25) this.brakeMarks(g,c);
    g.restore();
    if (this.state === 'sleep' && this.time - this.t0 > .6) this.zzz(g, x, y, scale, face);
    if (this.say > this.time) this.bubble(g, x, y, scale, face, c);
  }
  // ----- Từng khối của mèo. e = phần nở thêm để làm viền -----
  leg(g, c, n, e) { // chân thật: một khối nối từ vai/hông tới bàn chân
    const front=n==='a'||n==='b',r=front?6.5:7,fx=c[n+'x'],fy=c[n+'y'];
    const [x,y]=c.root ? c.root[n] : [(front?c.sx:c.hx)+(n==='a'?-3:n==='b'?2:n==='e'?-5:3),(front?c.sy:c.hy)+(n==='a'?5:6)];
    ribbon(g, [[x,y],[(x*.4+fx*.6),(y+fy)/2],[fx,fy-5.4]],r,r,5.8,e);
    g.beginPath();g.ellipse(fx-.8,fy-4.6,6.6+e,lerp(4.9,6,c.curl)+e,0,0,TAU);g.fill();
  }
  trunk(g, c, e) { // thân đi qua đúng ba điểm vai, bụng, hông; cổ rút lại khi cuộn
    const k=c.curl;
    ribbon(g, this.spine(c), c.sr, 2*c.cr-(c.sr+c.hr)/2, c.hr, e);
    ribbon(g, [[c.sx,c.sy],[c.sx,lerp((c.sy+c.dy)/2,c.sy,k)],[lerp(c.dx+2,c.sx,k),lerp(c.dy+3,c.sy,k)]], c.sr, lerp(17,c.sr,k), lerp(15,c.sr,k), e);
  }
  spine(c) { return [[c.sx,c.sy],[2*c.cx-(c.sx+c.hx)/2, 2*c.cy-(c.sy+c.hy)/2],[c.hx,c.hy]]; }
  tail(g, c, e) { chain(g,this.tailLine(c),e); }
  tailLine(c) { // các hình tròn nối thành đuôi; lúc ngủ chóp đuôi hơi cong lên
    const P=[0,1,2,3].map(i=>[c['t'+i+'x'],c['t'+i+'y']]), k=c.curl, r=[lerp(7,5.6,k),lerp(6.2,5.2,k),lerp(6.2,5,k)], list=[];
    for(let i=0;i<=26;i++) {
      const u=i/26, v=1-u, [x,y]=bez(P,u), tip=Math.max(0,(u-.72)/.28);
      list.push([x,y-tip*tip*3.4*c.sleep,r[0]*v*v+2*r[1]*u*v+r[2]*u*u-.8*c.sleep]);
    }
    return list;
  }
  headAt(c) { return new DOMMatrix([...this.axes(c),c.dx,c.dy]); }
  clipHead(g, c) { const cut=new Path2D(); cut.rect(-200,-200,400,400); cut.addPath(c.skull,this.headAt(c)); g.clip(cut,'evenodd'); } // chừa khuôn mặt ra
  skull(g, c, e) {
    const p=new Path2D(); p.addPath(c.skull,this.headAt(c));
    g.fill(p); if(e) { g.strokeStyle=g.fillStyle; g.lineWidth=e*2; g.stroke(p); }
    if(!c.ball) return;
    this.globe(g,c,e); for(const s of [-1,1]) this.ear(g,c,s,e);
  }
  globe(g, c, e) {
    // Hình chiếu của khối đầu 3D: elip xoay theo góc lộn, thêm hai tai hình nón
    const a=[HX*c.vx[0],HY*c.vy[0],HZ*c.vz[0]], b=[HX*c.vx[1],HY*c.vy[1],HZ*c.vz[1]];
    const xx=a.reduce((n,v)=>n+v*v,0), yy=b.reduce((n,v)=>n+v*v,0), xy=a.reduce((n,v,i)=>n+v*b[i],0), m=(xx+yy)/2, d=Math.hypot((xx-yy)/2,xy);
    const [ox,oy]=this.onHead(c,.5,0);
    g.beginPath(); g.ellipse(ox,oy,Math.sqrt(m+d)+e,Math.sqrt(Math.max(1,m-d))+e,Math.atan2(2*xy,xx-yy)/2,0,TAU); g.fill();
  }
  ear(g, c, s, e, open) {
    const [bx,by]=this.onHead(c,.5+s*17,-14.5), [tx,ty]=this.onHead(c,.5+s*22,earY(-26.6,c.fold));
    if(open) { const cut=new Path2D(); cut.rect(-200,-200,400,400); cut.arc(bx,by,8.4,0,TAU); g.clip(cut,'evenodd'); } // gốc tai liền với đầu
    chain(g,[[bx,by,7],[tx,ty,1.8]],e);
  }
  whiskers(g, c, e, tone) { // râu: chìa ra ngoài má
    const show=ease((c.vz[2]-.22)/.35); if(show<.02) return; // mặt quay đi thì râu khuất theo
    g.strokeStyle=tone; g.lineWidth = 2 + (color.edge === '#ffffff' ? e * 1.5 : 0);
    for (const [x1, y1, x2, y2] of [[-25,5,-34,3],[-25,10,-33,11],[26,5,35,3],[26,10,34,11]]) {
      const a=this.onHead(c,x1,y1,3), b=this.onHead(c,x1+(x2-x1)*show,y1+(y2-y1)*show,3);
      g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke();
    }
  }
  shape(g, c, e, tone) { // bóng dáng liền một màu, dùng làm viền sticker
    g.fillStyle=tone;
    this.tail(g,c,e); this.trunk(g,c,e);
    for(const n of ['b','f','e','a']) this.leg(g,c,n,e);
    if(flower) this.flower(g,c,e,tone);
    this.whiskers(g,c,e,tone); g.fillStyle=tone; this.skull(g,c,e);
  }
  // Tô màu lông từ sau ra trước. Khối nào nằm trước thì che khối sau và có nét viền mảnh ở chỗ chồng.
  fur(g, c) {
    const k=c.curl, z=c.z;
    const part=(tone,line,alpha,draw)=>{
      if(alpha>.01) { g.save(); g.globalAlpha=alpha; g.fillStyle=line; draw(.9); g.restore(); }
      g.fillStyle=tone; draw(0);
    };
    g.fillStyle=color.fur; this.tail(g,c,0);
    const items=[[z.body,()=>{
      part(color.fur,color.line,k*ease((z.body-z.head)/8),e=>this.trunk(g,c,e));
      this.backStripes(g,c);
      if(c.sleep>.01) this.rumpLine(g,c);
      if(c.ball) this.tailFront(g,c);
    }],[z.head,()=>this.head(g,c,part)]];
    if(c.ball) items.push([Math.max(z.body,z.head)+.01,()=>this.ballStripes(g,c)]);
    for(const n of ['b','f','e','a']){
      const far=n==='b'||n==='f', near=Math.min(ease((z[n]-z.body)/7),z[n]>z.head?ease((z[n]-z.head)/5):1);
      const creeping=ease(c.sneak);
      const tone=far?(creeping>.001&&k<.05?mixHex(color.far,color.line,.20*creeping):mixHex(color.far,color.fur,k)):color.fur;
      items.push([z[n],()=>{
        part(tone,color.line,k*near,e=>this.leg(g,c,n,e));
        if(c.ball&&(n==='e'||n==='f')) this.pads(g,c,n);
      }]);
    }
    if(c.sleep>.01) items.push([z.head+1,()=>this.sleepTail(g,c)]);
    items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
  }
  backStripes(g, c) {
    if(!color.stripe) return;
    const k=c.curl, line=this.spine(c), rm=2*c.cr-(c.sr+c.hr)/2;
    g.save(); g.strokeStyle = color.stripe; g.lineWidth = 3.4;
    if(c.roll<.6 && k<.98) {
      g.globalAlpha=1-k;
      for (const u of [.62, .8, .97]) {
        const [x, y] = bez(line, u), r = c.sr*(1-u)*(1-u) + 2*rm*u*(1-u) + c.hr*u*u, a = (u - .5) * 1.5;
        g.beginPath(); g.moveTo(x + Math.sin(a) * (r - 2.5), y - Math.cos(a) * (r - 2.5)); g.lineTo(x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8)); g.stroke();
      }
    }
    g.restore();
  }
  ballStripes(g, c) {
    if(color.stripe) { // vằn vắt ngang sống lưng của quả bóng
      g.save(); g.strokeStyle=color.stripe; g.lineWidth=3.4; g.globalAlpha=c.curl;
      for(const q of [-.1,.5,1.1,1.7]) {
        g.beginPath(); let pen=false;
        for(let i=-5;i<=5;i++) {
          const b=i*.1, [x,y,z]=c.ball.at(-Math.sin(q)*Math.cos(b),Math.cos(q)*Math.cos(b),Math.sin(b));
          const px=c.mid[0]+x*20.5, py=c.mid[1]+y*20.5;
          if(z<.12 || this.behindHead(c,px,py,z*20.5) || c.tailRuns.some(r=>r.some(p=>Math.hypot(p[0]-px,p[1]-py)<p[2]+2))) { pen=false; continue; }
          if(pen) g.lineTo(px,py); else g.moveTo(px,py); pen=true;
        }
        g.stroke();
      }
      g.restore();
    }
  }
  behindHead(c, x, y, z) { // nhìn từ điểm này ra ngoài có vướng khối đầu không (z tính từ tâm thân)
    const [hx,hy]=this.onHead(c,.5,0), d=[x-hx,y-hy,z-c.headZ], axes=[c.vx,c.vy,c.vz], size=[HX,HY,HZ];
    let a=0,b=0,q=-1;
    axes.forEach((v,i)=>{ const p=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/size[i], r=v[2]/size[i]; a+=r*r; b+=p*r; q+=p*p; });
    const t=b*b-a*q; return t>0 && Math.sqrt(t)>b;
  }
  tailFront(g, c) { // đoạn đuôi vòng ra phía trước thân
    const P=[0,1,2,3].map(i=>[c['t'+i+'x'],c['t'+i+'y']]), Z=c.tailZ, runs=[]; let run=null;
    for(let i=0;i<=30;i++) {
      const u=i/30, v=1-u, z=Z[0]*v*v*v+3*Z[1]*u*v*v+3*Z[2]*u*u*v+Z[3]*u*u*u;
      if(z<=c.z.body) { run=null; continue; }
      if(!run) runs.push(run=[]); run.push([...bez(P,u),lerp(6.2,5.2,c.curl)]);
    }
    c.tailRuns=runs; if(!runs.length) return;
    g.save(); g.beginPath(); g.arc(c.mid[0],c.mid[1],c.cr,0,TAU); g.clip();
    g.globalAlpha=c.curl; g.fillStyle=color.line; for(const r of runs) chain(g,r,.9); g.restore();
    g.fillStyle=color.fur; for(const r of runs) chain(g,r);
  }
  pads(g, c, n) { // đệm hồng dưới lòng bàn chân, chỉ thấy khi lòng bàn chân quay ra ngoài
    const {sole,side,toe}=c.ball; const show=c.curl*ease((sole[2]-.14)/.22); if(show<=.01) return;
    g.save(); g.globalAlpha=show; g.fillStyle='#f2a79d';
    g.transform(side[0],side[1],-toe[0],-toe[1],c[n+'x']-.8+sole[0]*4.5,c[n+'y']-4.6+sole[1]*4.5);
    g.beginPath(); g.ellipse(0,1.3,3.1,2.4,0,0,TAU); g.fill();
    for(const [x,y] of [[-3,-1.6],[0,-2.8],[3,-1.6]]) { g.beginPath(); g.arc(x,y,1.15,0,TAU); g.fill(); }
    g.restore();
  }
  flower(g, c, e, tone) { // hoa cắm trên đỉnh đầu, luôn xoè về phía người xem; rạp xuống khi đầu lộn ngược
    const [x,y]=this.onHead(c,1,-20), up=[-c.vy[0],-c.vy[1]], len=Math.hypot(up[0],up[1])*(1-.75*c.fold);
    const rot=Math.atan2(up[0],-up[1])+Math.sin(this.time*2.6)*.12*(1-c.curl), petal=1-.2*c.fold;
    const low=y-Math.cos(rot)*13*len+6.5*petal; // không để cánh hoa lún xuống đất
    g.save(); g.translate(x,y-Math.max(0,low)*c.curl); g.rotate(rot);
    g.strokeStyle = tone || '#5c8f63'; g.lineWidth = 1.8 + e * 2;
    g.beginPath(); g.moveTo(0, 2*len); g.quadraticCurveTo(-1, -5*len, 1, -10*len); g.stroke();
    g.fillStyle = tone || '#86b58a';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 4.4, -3*len, 4.6 + e, 2.2 + e, s * -.6, 0, TAU); g.fill(); }
    g.fillStyle = tone || '#f2a79d'; g.translate(1,-13*len);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 - 1.57; g.beginPath(); g.arc(Math.cos(a) * 3.7 * petal, Math.sin(a) * 3.7 * petal, 3.1 * petal + e, 0, TAU); g.fill(); }
    if (!tone) { g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(0, 0, 1.9, 0, TAU); g.fill(); }
    g.restore();
  }
  hug(g,c) { // đệm chân gắn đúng vào đầu chân đang vẽ; sao nằm giữa hai chân trước
    const alpha=ease((c.roll-.55)/.38);
    g.save(); g.globalAlpha=alpha;
    for(const n of ['f','e']) {
      const x=c[n+'x']-.8, y=c[n+'y']-4.6;
      g.save(); g.translate(x,y); g.rotate(n==='e'?.14:.32);
      g.fillStyle='#f2a79d';
      g.beginPath(); g.ellipse(0,1.1,3.6,2.65,0,0,TAU); g.fill();
      for(const [i,j] of [[-3.3,-1.9],[0,-3],[3.3,-1.9]]) {
        g.beginPath(); g.arc(i,j,1.25,0,TAU); g.fill();
      }
      g.restore();
    }
    const x=(c.ax+c.bx)/2, y=(c.ay+c.by)/2-13.5, r=11.4, rot=.12+c.rock*1.3;
    g.strokeStyle=color.edge; g.lineWidth=5; starPath(g,x,y,r,rot); g.stroke();
    g.strokeStyle=g.fillStyle='#ffd873'; g.lineWidth=2.5; g.stroke(); g.fill();
    // Hai chân trước vòng qua ôm lấy sao: cẳng chân nối từ ngực, có viền nên không lẫn vào thân.
    for(const n of ['b','a']) {
      const px=c[n+'x']-.8, py=c[n+'y']-4.6, from=[lerp(px,c.sx+12,.55),lerp(py,c.sy+2,.55)];
      const limb=e=>{ ribbon(g,[from,[lerp(from[0],px,.5),lerp(from[1],py,.5)+1.5],[px,py]],5.6,5.4,5.2,e); g.beginPath(); g.ellipse(px,py,6+e,5+e,-.1,0,TAU); g.fill(); };
      g.fillStyle=color.seam; limb(1); g.fillStyle=color.fur; limb(0);
      g.save(); this.clipHead(g,c); g.beginPath(); g.arc(from[0]-1,from[1]+1.5,6.8,0,TAU); g.fill(); g.restore();
      g.strokeStyle=color.seam; g.lineWidth=1.1;
      for(const i of [-1.8,1.6]) { g.beginPath(); g.moveTo(px+i,py-3.6); g.lineTo(px+i*.9,py-1.6); g.stroke(); }
    }
    g.restore();
  }
  dizzyStars(g,c) {
    g.save();g.globalAlpha=ease((c.dizzy-.2)/.6);
    const w=this.time-this.t0,y=c.dy-48;
    for(let i=0;i<3;i++){
      const a=w*4.3+i*Math.PI*2/3,x=c.dx+Math.cos(a)*28,sy=y+Math.sin(a)*6,r=4.2+Math.sin(a)*.6;
      g.fillStyle='#ffe08a';g.strokeStyle='#1b1a1a';g.lineWidth=1.35;
      starPath(g,x,sy,r,a);g.fill();g.stroke();
    }
    g.restore();
  }
  brakeMarks(g,c) {
    const w=this.time-this.t0;
    if(w>.39)return;
    g.save();g.globalAlpha=Math.sin(Math.min(1,w/.39)*Math.PI)*.72;g.strokeStyle='#a65e49';g.lineWidth=1.7;
    for(let i=0;i<3;i++){
      const x=c.ax+16+i*8,y=5+i%2*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y-1.3);g.stroke();
    }
    g.restore();
  }
  sleepTail(g, c) { // nửa sau của đuôi vòng ra trước thân, có viền riêng nên không chìm vào màu lông
    const list=this.tailLine(c);
    g.fillStyle=mixHex(color.fur,color.seam,ease(c.sleep)); chain(g,list.slice(13),1.1); // viền hiện dần bằng màu đặc
    g.fillStyle=color.fur; chain(g,list.slice(9));
  }
  rumpLine(g, c) { // mép mông đè lên gốc đuôi: đuôi mọc từ phía sau thân
    const list=this.tailLine(c).slice(0,16); let pen=false;
    g.save(); g.globalAlpha=ease(c.sleep); g.strokeStyle=color.seam; g.lineWidth=1.1; g.beginPath();
    for(let a=-1.3;a<=1.3;a+=.05) {
      const x=c.hx+Math.cos(a)*c.hr, y=c.hy+Math.sin(a)*c.hr;
      if(!list.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[2])) { pen=false; continue; }
      if(pen) g.lineTo(x,y); else g.moveTo(x,y); pen=true;
    }
    g.stroke(); g.restore();
  }
  sleepDetail(g,c) {
    // Nét ngón chân trên hai chân trước.
    g.save(); g.globalAlpha=ease((c.sleep-.55)/.4);g.strokeStyle=color.line;g.lineWidth=1.35;
    g.beginPath();g.moveTo(c.ax-2,-2.1);g.lineTo(c.ax-2,-.2);g.moveTo(c.bx-2,-2.1);g.lineTo(c.bx-2,-.2);g.stroke();
    g.restore();
  }
  head(g, c, part) {
    const earsUp=c.ball && -c.vy[2]>.15; // tai chĩa về phía người xem thì vẽ sau cùng
    const front=c.ball && -c.vy[2]>.3; // đỉnh đầu đang hướng ra ngoài thì hoa nằm trước đầu
    if(flower && !front) this.flower(g,c,0);
    this.whiskers(g,c,0,color.whisker);
    part(color.fur,color.line,c.ball?ease((c.z.head-c.z.body)/8):1,e=>this.skull(g,c,e));
    if(!earsUp) { this.innerEars(g,c); if(c.ball) { g.fillStyle=color.fur; this.globe(g,c,0); } }
    this.face(g,c);
    if(earsUp) for(const s of [-1,1]) { // mặt sau của tai khi nhìn từ gáy
      g.save(); part(color.fur,color.line,c.curl*ease((-c.vy[2]-.15)/.5),e=>this.ear(g,c,s,e,e>0)); g.restore();
    }
    if(earsUp) this.innerEars(g,c);
    if(flower && front) this.flower(g,c,0);
  }
  innerEars(g, c) {
    if(c.vz[2]<=.08) return;
    g.save(); g.globalAlpha=Math.min(1,(c.vz[2]-.08)*4); g.transform(...this.axes(c),c.dx,c.dy);
    g.fillStyle=color.ear; g.fill(c.inner); g.restore();
  }
  axes(c) { return [c.vx[0],c.vx[1],c.vy[0],c.vy[1]]; }
  // Dán một nét vẽ lên mặt cong của đầu. Nhìn thẳng thì giữ nguyên nét gốc; đầu lộn thì nét co lại rồi khuất hẳn.
  decal(g, c, x, y, draw, bend = 1.2) {
    const q=1-((x-.5)/HX)**2-(y/HY)**2, z=HZ*Math.sqrt(Math.max(.08,q)), lim=v=>Math.max(-bend,Math.min(bend,v));
    const gx=lim(-HZ*HZ*(x-.5)/(HX*HX*z)), gy=lim(-HZ*HZ*y/(HY*HY*z)), [px,py]=this.onHead(c,x,y,z);
    const ax=c.vx[0]+gx*c.vz[0], ay=c.vx[1]+gx*c.vz[1], bx=c.vy[0]+gy*c.vz[0], by=c.vy[1]+gy*c.vz[1];
    const seen=ease(((ax*by-ay*bx)/Math.sqrt(1+gx*gx+gy*gy)-.17)/.1); if(seen<=.01) return; // chỗ này đang quay ra sau
    g.save(); g.globalAlpha=seen; g.transform(ax,ay,bx,by,px,py); draw(); g.restore();
  }
  face(g, c) {
    const on=(x,y,draw,bend)=>this.decal(g,c,x,y,draw,bend), awake=(1-c.sleep)*(1-c.curl);
    const near=c.ball ? ease((c.z.head-c.z.body)/5) : 1; // đầu đang ở sau thân thì má và miệng bị thân che
    if(near<.02) { for(const s of [-1,1]) on(.5+s*12.5,1,()=>this.eye(g,c,s,0,0,false)); return; }
    if (color.stripe) for (const [x, l] of [[-6, 3.5], [.5, 6], [7, 3.5]]) on(x,-17.5,()=>{
      g.globalAlpha*=near;
      g.strokeStyle=color.stripe; g.lineWidth=3; g.beginPath(); g.moveTo(0,0); g.lineTo(0,l); g.stroke();
    },1.4);
    const lx=this.lookX*1.8*awake, ly=this.lookY*1.2*awake,
      smug=this.smug>this.time && this.state!=='swat' && c.sleep<.12 && c.roll<.3 && c.dizzy<.15 && c.stretch<.15 && c.curl<.15;
    for (const x of [-21, 22]) on(x,11.5,()=>{ g.globalAlpha*=near; g.fillStyle='rgba(245,140,140,.62)'; g.beginPath(); g.ellipse(0,0,4.2,2.5,0,0,TAU); g.fill(); },.6);
    for (const s of [-1, 1]) on(.5+s*12.5+lx, 1+ly, ()=>{
      this.eye(g,c,s,lx,ly,smug);
    });
    on(.5+lx, 11+ly*.6, ()=>{ // miệng ω
      g.globalAlpha*=near; g.strokeStyle=color.mouth; g.lineWidth=1.5;
      g.beginPath(); g.moveTo(-5,0); g.quadraticCurveTo(-3,3.6,0,.2); g.quadraticCurveTo(3,3.6,5,0); g.stroke();
    });
  }
  eye(g, c, s, lx, ly, smug) { // gốc toạ độ ở tâm mắt
    const dark = color.fur === '#0f0d0e' ? color.eye : color.pupil, open=Math.min(1,c.eye)*(1-this.blink);
    if(c.dizzy>.55) {
      g.fillStyle=color.pupil;g.strokeStyle=color.eye;g.lineWidth=2;g.beginPath();g.ellipse(0,0,8,8.6,0,0,TAU);g.fill();g.stroke();
      g.lineWidth=1.7;g.beginPath();
      for(let i=0;i<28;i++){const a=i/27*Math.PI*3.1+(this.time-this.t0)*5, r=5.6*i/27; g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
      g.stroke();
    } else if (open < .2) { // nhắm
      g.strokeStyle = dark; g.lineWidth = 2.2;
      g.beginPath(); g.arc(0, -1, 5.6, .35, Math.PI - .35); g.stroke();
    } else if (smug) { // mặt đắc ý: mắt lim dim
      g.translate(0,-1); g.rotate(s * .16);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 7.2, 5, 0, 0, Math.PI); g.fill();
      g.fillStyle = color.pupil; g.beginPath(); g.ellipse(-1.5, 0, 2.8, 3.4, 0, 0, Math.PI); g.fill();
      g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(-7.6, 0); g.lineTo(7.6, 0); g.stroke();
    } else {
      // Mí trên khép xuống che mắt; tròng mắt giữ nguyên hình, không bị bóp dẹt.
      const p=1-open, y0=lerp(-1,1,p), y1=lerp(-23,9,p);
      g.save();
      if(p>.02) {
        g.beginPath(); g.moveTo(-10,y0); g.quadraticCurveTo(0,y1,10,y0); g.lineTo(10,2); g.quadraticCurveTo(8,lerp(18,10,p),0,lerp(11,6.5,p)); g.quadraticCurveTo(-8,lerp(18,10,p),-10,2); g.closePath(); g.clip();
      }
      g.fillStyle = color.pupil; g.strokeStyle = color.eye; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 0, 8, 8.6, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(lx * .9 + 1, -3 + ly * .8, 2.7, 0, TAU); g.fill();
      g.beginPath(); g.arc(lx * .9 - 2.6, 3 + ly * .8, 1.1, 0, TAU); g.fill();
      g.restore();
      if(p>.2) { // nét mí
        g.globalAlpha*=Math.min(1,(p-.2)*4); g.strokeStyle=dark===color.eye?color.line:dark; g.lineWidth=2;
        g.beginPath(); g.moveTo(-8,lerp(y0,y1,.18)); g.quadraticCurveTo(0,lerp(y0,y1,.82),8,lerp(y0,y1,.18)); g.stroke();
      }
    }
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

// ---------- Dùng chung cho demo và app: nhận ra vòng tròn vẽ bằng chuột, tốc độ lăn theo bánh xe ----------
function circleGesture(points) {
  // Kiểm tra độ phủ góc, độ cong cùng chiều, độ tròn và độ khép vòng.
  if(points.length<13)return false;
  for(const seconds of [1.65,1.15,.8,.55]) {
    const p=points.filter(v=>v.t>=points[points.length-1].t-seconds);
    if(p.length<13||p[p.length-1].t-p[0].t<.32)continue;
    const xs=p.map(v=>v.x),ys=p.map(v=>v.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const w=maxX-minX,h=maxY-minY,diam=Math.max(w,h);
    if(Math.min(w,h)<34||Math.min(w,h)/diam<.56)continue;
    const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
    let sum=0,travel=0,mean=0,ss=0,prev;
    for(const v of p){
      const r=Math.hypot(v.x-cx,v.y-cy),a=Math.atan2(v.y-cy,v.x-cx);
      mean+=r;ss+=r*r;
      if(prev!==undefined){let d=a-prev;while(d>Math.PI)d-=2*Math.PI;while(d< -Math.PI)d+=2*Math.PI;sum+=d;travel+=Math.abs(d);}
      prev=a;
    }
    mean/=p.length;const deviation=Math.sqrt(Math.max(0,ss/p.length-mean*mean))/Math.max(1,mean);
    const closure=Math.hypot(p[0].x-p[p.length-1].x,p[0].y-p[p.length-1].y);
    if(Math.abs(sum)>5.35&&Math.abs(sum)/Math.max(.01,travel)>.80&&deviation<.35&&(closure<diam*.62||Math.abs(sum)>6.2))return true;
  }
  return false;
}
const ROLL={slow:7.4,fast:12,land:2.6,brake:15,hold:.2}; // rad/giây, rad/giây², giây

// ---------- Tiếng meo ----------
// Mô phỏng cách mèo kêu: thanh quản rung với cao độ uốn hình vòm, miệng ngậm rồi mở ra khép lại (m-i-a-o-u) làm từng hoạ âm to nhỏ khác nhau.
// Mỗi dòng: thời điểm (0..1), độ to, cao độ, ba vùng vang của miệng (Hz), độ mở miệng.
const MEOW_SHAPE = [
  [0,   0,   .72,  450, 1500, 3600, 0],
  [.08, .26, .79,  480, 1700, 3700, .08], // m
  [.18, .70, .92,  760, 2900, 4300, .65], // i
  [.34, 1,   1,   1200, 2550, 4400, 1],   // a
  [.52, .92, .985,1300, 2050, 4200, .95],
  [.72, .58, .87,  900, 1450, 4000, .5],  // o
  [.88, .22, .75,  600, 1050, 3800, .18], // u
  [1,   0,   .66,  480,  900, 3700, 0],
];
// Giọng mèo con. pitch: cao thấp (Hz), secs: dài ngắn (giây), throat: càng lớn thân mèo càng nhỏ, trill: rung "mrr" lúc đầu (0..1).
const MEOW = { pitch: 980, secs: .46, throat: 1.22, trill: 0 };
function meowSamples(rate, { pitch, secs, throat, trill } = MEOW) {
  const N = Math.round(rate * secs), out = new Float32Array(N), HARM = 12, phase = new Float64Array(HARM + 1), amp = new Float64Array(HARM + 1), next = new Float64Array(HARM + 1);
  for (let k = 1; k <= HARM; k++) phase[k] = k * k * 1.7; // lệch pha cố định để tiếng không bị gắt
  const at = (u, i) => { // đường cong mượt đi qua các mốc
    let j = 1; while (j < MEOW_SHAPE.length - 2 && u > MEOW_SHAPE[j + 1][0]) j++; if (u < MEOW_SHAPE[1][0]) j = 0;
    const K = MEOW_SHAPE, a = K[j], b = K[j + 1], p = K[j - 1] || a, q = K[j + 2] || b, h = b[0] - a[0], x = (u - a[0]) / h;
    const m0 = (b[i] - p[i]) / (b[0] - p[0]) * h, m1 = (q[i] - a[i]) / (q[0] - a[0]) * h, x2 = x * x, x3 = x2 * x;
    return (2*x3 - 3*x2 + 1) * a[i] + (x3 - 2*x2 + x) * m0 + (3*x2 - 2*x3) * b[i] + (x3 - x2) * m1;
  };
  const STEP = 64; let wob = 0, wobTo = 0, low = 0, band = 0, peak = 0, f0 = 0, loud = 0, f2 = 0, loudTo, f0To, f2To;
  const plan = n => { // độ to của từng hoạ âm tại một thời điểm
    const u = Math.min(1, n / N), t = n / rate, open = Math.max(0, at(u, 6)), F = [at(u, 3) * throat, at(u, 4) * throat, at(u, 5) * throat], B = [260, 380, 700], G = [1, .75 * open + .04, .5 * open];
    if (n % (STEP * 12) === 0) wobTo = (Math.random() - .5) * 2;
    wob += (wobTo - wob) * .12;
    f0To = pitch * at(u, 2) * (1 + .006 * wob + .007 * u * Math.sin(t * TAU * 6.2)); f2To = F[1];
    const purr = trill * Math.max(0, 1 - u / .42);
    loudTo = Math.max(0, at(u, 1)) * (1 + .05 * wob) * (1 - purr * (.5 - .5 * Math.cos(t * TAU * 27)));
    for (let k = 1; k <= HARM; k++) {
      const f = f0To * k; let r = .01 * open; if (f > rate * .45) { next[k] = 0; continue; }
      for (let i = 0; i < 3; i++) r += G[i] / Math.hypot(1, (f - F[i]) / (B[i] * .5));
      next[k] = r * k ** -(.35 + 1.1 * (1 - open));
    }
  };
  plan(0); f0 = f0To; loud = loudTo; f2 = f2To; amp.set(next);
  for (let n = 0; n < N; n += STEP) {
    plan(n + STEP);
    const df = (f0To - f0) / STEP, dl = (loudTo - loud) / STEP, d2 = (f2To - f2) / STEP;
    for (let j = 0; j < STEP && n + j < N; j++) {
      f0 += df; loud += dl; f2 += d2; let y = 0; const w = TAU * f0 / rate, x = j / STEP;
      for (let k = 1; k <= HARM; k++) { phase[k] = (phase[k] + w * k) % TAU; y += Math.sin(phase[k]) * (amp[k] + (next[k] - amp[k]) * x); }
      const c = 2 * Math.sin(Math.PI * f2 / rate), hiss = Math.random() * 2 - 1; // hơi thở, vang theo miệng
      low += c * band; band += c * (hiss - low - .7 * band);
      y = (y + band * .045) * loud; out[n + j] = y; peak = Math.max(peak, Math.abs(y));
    }
    f0 = f0To; loud = loudTo; f2 = f2To; amp.set(next);
  }
  for (let n = 0; n < N; n++) out[n] /= peak || 1;
  return out;
}
function playMeow(A, voice = MEOW) { // mỗi lần kêu cao thấp, dài ngắn hơi khác nhau
  const vary = v => v * (.94 + Math.random() * .12), x = meowSamples(A.sampleRate, { ...voice, pitch: vary(voice.pitch), secs: vary(voice.secs) });
  const b = A.createBuffer(1, x.length, A.sampleRate), src = A.createBufferSource(), vol = A.createGain();
  b.copyToChannel(x, 0); src.buffer = b; vol.gain.value = .12; src.connect(vol).connect(A.destination); src.start();
}
return { Cat, DOT, MID, TAU, HEAD, ACTIONS, ROLL, lerp, ease, circleGesture, playMeow, setColor(name) { color = COLORS[name]; }, setFlower(on) { flower = on; } };
})();
