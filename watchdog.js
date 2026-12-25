// Tiến trình phụ: khi app chính biến mất vì bất cứ lý do gì, ống stdin đóng lại và con trỏ được trả về.
const { restoreCursors } = require('./win32');
process.stdin.resume();
const done = () => { restoreCursors(); process.exit(0); };
process.stdin.on('end', done); process.stdin.on('close', done); process.stdin.on('error', done);
