# Nguynca Cursor

<img src="assets/icon.png" alt="Mèo" width="160"> <img src="assets/icon-ca.png" alt="Cá" width="160">

Con vật đuổi theo con trỏ chuột trên màn hình Windows. Mọi cú click đều xuyên qua nó.

- **Mèo:** chuột thành chấm tròn; mèo chạy theo, vồ khi click, lăn khi click đúp, ngủ khi để yên. Cuộn chuột thì mèo cuộn tròn lăn theo, rê chậm thì rón rén, rê nhanh rồi dừng thì phanh, xoay vòng thì chóng mặt.
- **Cá:** chuột thành bong bóng; cá bơi theo, tạo gợn nước khi click, lộn vòng khi click đúp, ngủ khi để yên. Nhấn giữ thì cá thổi bong bóng, thả ra thì vỡ. Cuộn chuột thì cá lặn hoặc ngoi lên, rê nhanh thì bơi gấp rồi hãm lại, xoay vòng thì chóng mặt, lắc chuột thì giật mình, dừng trên nút hoặc liên kết thì tò mò.

## Dùng app

- Mở `Nguynca Cursor.exe` để bật, mở lần nữa để tắt.
- `Ctrl+Alt+M`: tạm dừng hoặc gọi con vật lại.
- Biểu tượng cạnh đồng hồ: chọn con vật, đổi màu, cỡ, hoa (mèo), âm thanh, khởi động cùng Windows, thoát.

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
| `demo/cat-demo.html`, `demo/fish-demo.html` | Trang demo, cũng là **nơi gốc của hình** từng con |
| `renderer/*-shape.js` | Phần vẽ, tự sinh từ demo. Đừng sửa tay |
| `renderer/cat.js`, `renderer/fish.js` | Hành vi riêng của từng con |
| `renderer/overlay.js` | Phần chung: vị trí chuột, vòng lặp, tấm vẽ đi theo con vật |
| `settings.js` | Danh sách con vật, màu, cỡ và cài đặt được nhớ |
| `main.js` | Cửa sổ trong suốt, khay hệ thống, đọc chuột |
| `win32.js`, `cursor-image.js` | Đổi và trả lại con trỏ Windows |
| `wheel.js` | Đọc bánh xe chuột ở luồng riêng, chỉ bật khi con vật đang hiện cần tới |
| `watchdog.js` | Trả lại con trỏ nếu app bị tắt đột ngột |
| `docs/thiet-ke.md` | Bản thiết kế |

Sửa dáng: sửa trong trang demo của con đó, rồi chạy `npm run sync`.

## Thêm con mới

1. Bỏ trang demo vào `demo/`, thêm một mục trong `tools/sync.js`, chạy `npm run sync`.
2. Viết `renderer/<con>.js` theo mẫu `fish.js`, nạp nó trong `overlay.html` và thêm vào `PETS` của `overlay.js`.
3. Thêm tên, màu, kiểu con trỏ và biểu tượng vào `PETS` của `settings.js`. Menu tự có con mới.
