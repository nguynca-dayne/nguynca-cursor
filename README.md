# Nguynca Cursor

![Mèo](assets/icon.png)

Con mèo đuổi theo con trỏ chuột trên màn hình Windows. Mũi tên chuột đổi thành chấm tròn, mèo chạy theo, vồ khi click, lăn khi click đúp và ngủ khi để yên. Mọi cú click đều xuyên qua mèo.

## Dùng app

- Mở `Nguynca Cursor.exe` để bật, mở lần nữa để tắt.
- `Ctrl+Alt+M`: tạm dừng hoặc gọi mèo lại.
- Biểu tượng cạnh đồng hồ: đổi màu, cỡ, hoa, âm thanh, khởi động cùng Windows, thoát.

## Chạy từ code

Cần Windows 64-bit và Node.js 22 trở lên.

```
npm install
npm start        # chạy thử
npm test         # kiểm thử
npm run build    # đóng gói vào thư mục dist
```

## Cấu trúc

| Đường dẫn | Việc |
|---|---|
| `demo/cat-demo.html` | Trang demo, cũng là **nơi gốc của hình mèo** |
| `renderer/cat-shape.js` | Phần vẽ, tự sinh từ demo. Đừng sửa tay |
| `renderer/overlay.js` | Hành vi: đuổi, vồ, lăn, ngủ |
| `main.js` | Cửa sổ trong suốt, khay hệ thống, đọc chuột |
| `win32.js`, `cursor-image.js` | Đổi và trả lại con trỏ Windows |
| `watchdog.js` | Trả lại con trỏ nếu app bị tắt đột ngột |
| `docs/thiet-ke.md` | Bản thiết kế |

Sửa dáng mèo: sửa trong `demo/cat-demo.html`, rồi chạy `npm run sync-cat`.
