// Mọi lời gọi hàm Windows nằm ở đây.
const koffi = require('koffi');
const user32 = koffi.load('user32.dll');
const RECT = koffi.struct('RECT', { left: 'long', top: 'long', right: 'long', bottom: 'long' });
koffi.struct('CURSORINFO', { cbSize: 'uint32', flags: 'uint32', hCursor: 'intptr', x: 'long', y: 'long' });
koffi.struct('MONITORINFO', { cbSize: 'uint32', rcMonitor: RECT, rcWork: RECT, dwFlags: 'uint32' });

const LoadImageW = user32.func('void* __stdcall LoadImageW(void* inst, str16 name, uint type, int cx, int cy, uint flags)');
const SetSystemCursor = user32.func('bool __stdcall SetSystemCursor(void* cur, uint32 id)');
const SystemParametersInfoW = user32.func('bool __stdcall SystemParametersInfoW(uint action, uint p, void* pv, uint ini)');
const GetCursorInfo = user32.func('bool __stdcall GetCursorInfo(_Inout_ CURSORINFO* i)');
const LoadCursorW = user32.func('intptr __stdcall LoadCursorW(intptr inst, intptr name)');
const GetAsyncKeyState = user32.func('int16 __stdcall GetAsyncKeyState(int key)');
const GetSystemMetrics = user32.func('int __stdcall GetSystemMetrics(int i)');
const GetDoubleClickTime = user32.func('uint __stdcall GetDoubleClickTime()');
const GetForegroundWindow = user32.func('intptr __stdcall GetForegroundWindow()');
const GetWindowRect = user32.func('bool __stdcall GetWindowRect(intptr w, _Out_ RECT* r)');
const MonitorFromWindow = user32.func('intptr __stdcall MonitorFromWindow(intptr w, uint32 f)');
const GetMonitorInfoW = user32.func('bool __stdcall GetMonitorInfoW(intptr m, _Inout_ MONITORINFO* i)');
const GetWindowLongW = user32.func('long __stdcall GetWindowLongW(intptr w, int i)');
const GetClassNameW = user32.func('int __stdcall GetClassNameW(intptr w, _Out_ uint16* s, int n)');

const OCR_NORMAL = 32512, IDC_HAND = 32649, IMAGE_CURSOR = 2, LR_LOADFROMFILE = 0x10, SPI_SETCURSORS = 0x57;

// Chỉ thay mũi tên thường; con trỏ gõ chữ, bàn tay, kéo giãn giữ nguyên.
function setArrow(file, size) {
  const cur = LoadImageW(null, file, IMAGE_CURSOR, size, size, LR_LOADFROMFILE);
  return !!cur && SetSystemCursor(cur, OCR_NORMAL);
}
// Nạp lại bộ con trỏ người dùng đang cài (đọc từ cài đặt Windows, app không ghi gì vào đó).
function restoreCursors() { return SystemParametersInfoW(SPI_SETCURSORS, 0, null, 0); }

function leftButton() { // bit thấp bắt được cả cú click ngắn hơn một nhịp đọc
  const s = GetAsyncKeyState(GetSystemMetrics(23) ? 2 : 1);
  return { down: (s & 0x8000) !== 0, tapped: (s & 1) !== 0 };
}

// Con trỏ đang là hình bàn tay của Windows, tức là chuột nằm trên một nút hoặc liên kết.
function overHand() {
  const info = { cbSize: koffi.sizeof('CURSORINFO'), flags: 0, hCursor: 0, x: 0, y: 0 };
  return GetCursorInfo(info) && !!info.hCursor && info.hCursor === LoadCursorW(0, IDC_HAND);
}

const SHELL = new Set(['Progman', 'WorkerW', 'Shell_TrayWnd', 'Windows.UI.Core.CoreWindow', 'XamlExplorerHostIslandWindow', 'ForegroundStaging', 'MultitaskingViewFrame']);
function isFullscreen(r, m, style) {
  const covers = r.left <= m.left && r.top <= m.top && r.right >= m.right && r.bottom >= m.bottom;
  return covers && (style & 0xC00000) !== 0xC00000; // cửa sổ phóng to thường vẫn còn thanh tiêu đề
}
function fullscreenAppActive() {
  const w = GetForegroundWindow();
  if (!w) return false;
  const r = {}, info = { cbSize: koffi.sizeof('MONITORINFO'), rcMonitor: { left: 0, top: 0, right: 0, bottom: 0 }, rcWork: { left: 0, top: 0, right: 0, bottom: 0 }, dwFlags: 0 };
  if (!GetWindowRect(w, r) || !GetMonitorInfoW(MonitorFromWindow(w, 2), info)) return false;
  if (!isFullscreen(r, info.rcMonitor, GetWindowLongW(w, -16))) return false;
  const buf = new Uint16Array(128), n = GetClassNameW(w, buf, 128);
  return !SHELL.has(String.fromCharCode(...buf.subarray(0, n)));
}
module.exports = { setArrow, restoreCursors, leftButton, overHand, fullscreenAppActive, isFullscreen, doubleClickMs: () => GetDoubleClickTime() };
