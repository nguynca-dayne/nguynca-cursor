// Đọc bánh xe chuột của cả máy, vì cửa sổ con vật cho mọi thao tác xuyên qua nên không tự nhận được.
// Chạy ở luồng riêng và đọc theo lô: chuột chơi game gửi hàng nghìn tin mỗi giây cũng không làm nặng app, và không chen vào đường đi của chuột.
const { parentPort } = require('node:worker_threads');
const koffi = require('koffi');
const user32 = koffi.load('user32.dll');
const DEVICE = koffi.struct({ page: 'uint16', usage: 'uint16', flags: 'uint32', target: 'intptr' });
const CreateWindowExW = user32.func('intptr __stdcall CreateWindowExW(uint32 ex, str16 cls, str16 name, uint32 style, int x, int y, int w, int h, intptr parent, intptr menu, intptr inst, void* p)');
const RegisterRawInputDevices = user32.func('RegisterRawInputDevices', 'bool', [koffi.pointer(DEVICE), 'uint', 'uint']);
const GetRawInputBuffer = user32.func('uint __stdcall GetRawInputBuffer(_Out_ uint8_t* data, _Inout_ uint* size, uint header)');

const HWND_MESSAGE = -3, INPUTSINK = 0x100, REMOVE = 1, HEADER = 24, WHEEL = 0x400, FAILED = 0xFFFFFFFF;
const box = CreateWindowExW(0, 'Static', null, 0, 0, 0, 0, 0, HWND_MESSAGE, 0, 0, null); // hộp thư ẩn để Windows gửi vào
const data = Buffer.alloc(64 * 1024);
let timer = null;

function listen(on) {
  const d = { page: 1, usage: 2, flags: on ? INPUTSINK : REMOVE, target: on ? box : 0 };
  if (!RegisterRawInputDevices(d, 1, koffi.sizeof(DEVICE))) throw new Error('RegisterRawInputDevices');
}
function read() { // cộng dồn số nấc của cả lô; dương = cuộn xuống, 100 = một nấc, giống trang web
  let sum = 0;
  for (;;) {
    const n = GetRawInputBuffer(data, [data.length], HEADER);
    if (!n || n === FAILED) break;
    for (let i = 0, at = 0; i < n; i++) {
      if (data.readUInt32LE(at) === 0 && data.readUInt16LE(at + HEADER + 4) & WHEEL) sum -= data.readInt16LE(at + HEADER + 6) / 1.2;
      at += (data.readUInt32LE(at + 4) + 7) & ~7;
    }
  }
  return sum;
}
parentPort.on('message', on => {
  if (on === !!timer) return;
  listen(on);
  if (on) { read(); timer = setInterval(() => { const n = read(); if (n) parentPort.postMessage(n); }, 15); }
  else { clearInterval(timer); timer = null; }
});
