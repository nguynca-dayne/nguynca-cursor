const { app, BrowserWindow, Tray, Menu, screen, nativeImage, globalShortcut, ipcMain } = require('electron');
const { spawn } = require('node:child_process');
const { Worker } = require('node:worker_threads');
const fs = require('node:fs'), path = require('node:path');
const win32 = require('./win32'), settings = require('./settings');

const SHORTCUT = 'Control+Alt+M';
let win, tray, watchdog, wheel, cfg, cfgFile, ready = false;
let paused = false, covered = false, display, sent = {}, wasDown = false, wasHand = false, lastClick = { t: 0, x: 0, y: 0 }, ticks = 0;

if (!app.requestSingleInstanceLock()) app.quit();
else {
  // Con vật chỉ là một tấm hình nhỏ nên vẽ bằng CPU là đủ; tránh lỗi GPU sập lúc khởi động ở một số máy.
  if (!process.argv.includes('--gpu')) app.disableHardwareAcceleration();
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
  app.whenReady().then(start);
  app.on('second-instance', () => app.quit()); // bấm biểu tượng lần nữa là tắt
}

const pet = () => settings.PETS[cfg.pet];
const trayImage = () => nativeImage.createFromPath(path.join(__dirname, 'assets', pet().icon)).resize({ width: 32, height: 32 });
function sendConfig() { win.webContents.send('config', { ...cfg, color: cfg.colors[cfg.pet] }); }

function applyCursor() {
  if (paused || covered) return win32.restoreCursors();
  const c = pet().cursor(Math.max(cfg.size, 0.8) * display.scaleFactor, ...pet().colors[cfg.colors[cfg.pet]]); // chấm không nhỏ quá để còn dễ thấy
  const file = path.join(app.getPath('userData'), 'cham.cur');
  fs.writeFileSync(file, c.data);
  if (!win32.setArrow(file, c.size)) console.error('Không đổi được con trỏ');
}
function startWatchdog() {
  watchdog = spawn(process.execPath, [path.join(__dirname, 'watchdog.js')], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, stdio: ['pipe', 'ignore', 'ignore'], detached: true, windowsHide: true });
  watchdog.on('error', e => console.error('watchdog', e.message));
  watchdog.stdin.on('error', () => {});
  watchdog.unref();
}
function startWheel() { // hỏng thì con vật chỉ không theo bánh xe, các phần khác vẫn chạy
  wheel = new Worker(path.join(__dirname, 'wheel.js'));
  wheel.on('message', delta => { if (ready && !paused && !covered) win.webContents.send('wheel', delta); });
  wheel.on('error', e => console.error('Không đọc được bánh xe chuột', e.message));
}
const listenWheel = () => wheel?.postMessage(!paused && !covered && pet().wheel);
// Chừa 1px ở đáy để Windows không coi cửa sổ này là ứng dụng toàn màn hình
const area = d => ({ ...d.bounds, height: d.bounds.height - 1 });

function start() {
  cfgFile = path.join(app.getPath('userData'), 'settings.json');
  cfg = settings.load(cfgFile);
  display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  win = new BrowserWindow({
    ...area(display), show: false, transparent: true, frame: false, focusable: false, skipTaskbar: true, resizable: false,
    movable: false, hasShadow: false, thickFrame: false, fullscreenable: false, alwaysOnTop: true, title: 'Nguynca Cursor',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setIgnoreMouseEvents(true);
  win.loadFile(path.join(__dirname, 'renderer/overlay.html'));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('render-process-gone', () => app.quit());
  ipcMain.once('ready', () => {
    ready = true;
    sendConfig();
    win.setBounds(area(display));
    startWatchdog(); startWheel(); refresh();
  });
  tray = new Tray(trayImage());
  tray.on('click', () => tray.popUpContextMenu());
  tray.on('double-click', togglePause);
  if (!globalShortcut.register(SHORTCUT, togglePause)) console.error('Phím tắt đang bị ứng dụng khác dùng');
  buildMenu();
  screen.on('display-metrics-changed', () => { display = null; });
  screen.on('display-removed', () => { display = null; });
  const timer = setInterval(poll, 15);
  // Dừng đọc chuột ngay khi cửa sổ đóng, nếu không poll() sẽ gọi vào cửa sổ đã huỷ và app kẹt lại
  win.on('closed', () => { ready = false; clearInterval(timer); });
}

function refresh() { // hiện/ẩn con vật và con trỏ theo trạng thái hiện tại
  const show = !paused && !covered;
  win.webContents.send('visible', show);
  if (show) { win.showInactive(); win.setAlwaysOnTop(true, 'screen-saver'); } else win.hide();
  applyCursor(); listenWheel();
}
function togglePause() { if (!ready) return; paused = !paused; refresh(); buildMenu(); }
function change(patch) {
  Object.assign(cfg, patch);
  try { settings.save(cfgFile, cfg); } catch (e) { console.error('Không lưu được cài đặt', e.message); }
  sendConfig(); applyCursor(); buildMenu();
  if (patch.pet) { tray.setImage(trayImage()); listenWheel(); }
}

function poll() {
  if (!ready) return;
  if (++ticks % 33 === 0) { // khoảng nửa giây một lần
    const c = win32.fullscreenAppActive();
    if (c !== covered) { covered = c; refresh(); }
  }
  const btn = win32.leftButton();
  if (paused || covered) { wasDown = btn.down; return; }

  const p = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(p);
  if (!display || d.id !== display.id) {
    const old = win.getBounds(); display = d;
    win.setBounds(area(d));
    win.webContents.send('shift', { x: old.x - d.bounds.x, y: old.y - d.bounds.y });
    applyCursor();
  }
  const x = p.x - display.bounds.x, y = p.y - display.bounds.y;
  if (x !== sent.x || y !== sent.y) { sent = { x, y }; win.webContents.send('pointer', x, y); }

  if (ticks % 7 === 0 && pet().hand) { // khoảng 0,1 giây một lần
    const h = win32.overHand();
    if (h !== wasHand) { wasHand = h; win.webContents.send('hand', h); }
  }
  const pressed = !wasDown && (btn.down || btn.tapped);
  if (pressed) {
    const t = Date.now(), twice = t - lastClick.t < win32.doubleClickMs() && Math.hypot(p.x - lastClick.x, p.y - lastClick.y) < 5;
    lastClick = { t: twice ? 0 : t, x: p.x, y: p.y };
    win.webContents.send('click', twice);
  }
  if (!btn.down && (wasDown || pressed)) win.webContents.send('release');
  wasDown = btn.down;
}

function buildMenu() {
  const login = app.isPackaged && app.getLoginItemSettings().openAtLogin;
  tray.setToolTip(paused ? 'Nguynca Cursor (đang tạm dừng)' : 'Nguynca Cursor');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Con vật', submenu: Object.keys(settings.PETS).map(name => ({ label: name, type: 'radio', checked: cfg.pet === name, click: () => change({ pet: name }) })) },
    { label: 'Màu', submenu: Object.keys(pet().colors).map(color => ({ label: color, type: 'radio', checked: cfg.colors[cfg.pet] === color, click: () => change({ colors: { ...cfg.colors, [cfg.pet]: color } }) })) },
    { label: 'Cỡ', submenu: Object.entries(settings.SIZES).map(([label, size]) => ({ label, type: 'radio', checked: cfg.size === size, click: () => change({ size }) })) },
    { label: 'Cài hoa', type: 'checkbox', visible: pet().flower, checked: cfg.flower, click: () => change({ flower: !cfg.flower }) },
    { label: 'Âm thanh', type: 'checkbox', checked: cfg.sound, click: () => { change({ sound: !cfg.sound }); if (cfg.sound) win.webContents.send('voice'); } },
    { type: 'separator' },
    { label: 'Tạm dừng', type: 'checkbox', checked: paused, accelerator: SHORTCUT, registerAccelerator: false, click: togglePause },
    { label: 'Khởi động cùng Windows', type: 'checkbox', checked: login, enabled: app.isPackaged, click: () => { app.setLoginItemSettings({ openAtLogin: !login }); buildMenu(); } },
    { type: 'separator' },
    { label: 'Thoát', click: () => app.quit() },
  ]));
}
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => { globalShortcut.unregisterAll(); if (cfg) win32.restoreCursors(); });
