# Thiết kế: Nguynca Cursor cho Windows

Ngày 25/12/2026. Trạng thái: **đã duyệt (cách A)**.

## Mục tiêu

Con mèo trong `demo/cat-demo.html` chạy trên toàn màn hình Windows, đuổi theo con trỏ chuột trong lúc bạn dùng máy bình thường.

- **Phải đạt:** hình và chuyển động giống hệt demo; không cản click; tắt app là chuột về như cũ.
- **Không làm ở bản đầu:** bản Mac, trình cài đặt, tự cập nhật, bán hàng, phụ kiện mới.
- **Coi như hỏng nếu:** mất con trỏ chuột, click bị lệch hoặc bị chặn, máy nóng hay giật vì con mèo.

## Các cách làm

| Cách | Được | Mất |
|---|---|---|
| **A. Electron (đề xuất)** | Dùng lại nguyên phần vẽ của demo nên hình giống hệt; máy đã có Node | Nặng: thư mục app cỡ vài trăm MB, tốn RAM như mở thêm một trình duyệt nhỏ |
| **B. Viết lại bằng C#** | Rất nhẹ | Phải viết lại toàn bộ phần vẽ, dễ lệch dáng đã duyệt; mỗi lần sửa dáng phải sửa hai nơi |
| **C. Tauri** | Nhẹ hơn A, vẫn dùng lại phần vẽ | Phải cài thêm Rust và bộ biên dịch C++ |

Đề xuất **A** vì dáng mèo là thứ đã sửa nhiều lần nhất, nên giữ một nguồn hình duy nhất.

## Cách hoạt động

**Cửa sổ mèo.** Một cửa sổ trong suốt phủ màn hình, luôn nằm trên cùng, mọi click xuyên qua nó. Nếu có nhiều màn hình, cửa sổ chuyển sang màn hình đang có chuột.

**Chấm tròn chính là con trỏ thật.** App đổi hình mũi tên của Windows thành chấm tròn, thay vì giấu con trỏ rồi vẽ chấm giả.
- Chấm không bị trễ so với tay, điểm click nằm đúng tâm chấm.
- App có bị treo thì vẫn còn chấm để dùng chuột.
- Con trỏ gõ chữ, bàn tay, kéo giãn và chờ giữ nguyên hình của Windows.
- Đổi lại: chấm không bẹp xuống khi bị vồ như trong demo. Sao vẫn văng ra.

**Trả lại con trỏ.** Khi thoát hoặc tạm dừng, app nạp lại bộ con trỏ bạn đang cài. Một tiến trình phụ làm việc này nếu app chết đột ngột. Thay đổi không ghi vào cài đặt Windows, nên khởi động lại máy cũng về như cũ.

**Hành vi mèo**

| Bạn làm | Mèo làm |
|---|---|
| Di chuột | Đuổi theo; chấm càng xa chạy càng nhanh |
| Click trái | Lao tới sát chấm rồi vồ, sau đó đắc ý |
| Click đúp | Lăn ngửa ôm sao |
| Để yên 1 giây / 6 giây | Ngồi / ngủ |
| Di chuột khi mèo đang ngủ | Dậy, kêu "Meo!" rồi đuổi tiếp |

Phím M của demo bỏ đi, vì bạn cần gõ chữ M.

**Biểu tượng ở khay hệ thống:** màu, cỡ, hoa, âm thanh, tạm dừng, khởi động cùng Windows, thoát. Các lựa chọn được nhớ cho lần sau.

**Mặc định:** mèo đen, cỡ 70% so với demo cho đỡ che chữ, có hoa, tắt tiếng, không tự khởi động cùng Windows. Phím tắt tạm dừng: `Ctrl+Alt+M`.

**Tự ẩn** khi có game hoặc video chiếm toàn màn hình.

## Riêng tư

App chỉ đọc vị trí chuột, trạng thái hai nút chuột, độ cuộn của bánh xe (từ bản 0.3), con trỏ có đang là hình bàn tay hay không (từ bản 0.4, chỉ khi chọn cá) và việc có cửa sổ toàn màn hình hay không. Không đọc bàn phím ngoài phím tắt đã đăng ký, không chụp màn hình, không kết nối mạng.

## Hiệu năng

Vẽ tối đa 60 hình/giây, giảm xuống khi mèo ngủ, dừng hẳn khi ẩn hoặc tạm dừng. CPU và RAM sẽ được đo trên máy này và báo số thật khi giao.

## Giới hạn đã biết

- Khi cửa sổ đang dùng chạy bằng quyền Administrator, mèo có thể không nhận ra click.
- App chưa có chữ ký số, nên gửi cho máy khác thì Windows có thể hiện cảnh báo.

## Kiểm tra trước khi giao

1. Click, kéo thả và cuộn xuyên qua mèo ở vài ứng dụng.
2. Thoát bình thường, tạm dừng và ép tắt app: con trỏ đều trở lại.
3. So từng tư thế với demo.
4. Màn hình đang phóng to 125% hay 150%: mèo đứng đúng cạnh chấm.
5. Đo CPU và RAM lúc đuổi, lúc ngủ, lúc tạm dừng.

## Cần tải về

Electron (khung chạy app), `koffi` (gọi hàm Windows để đổi con trỏ) và công cụ đóng gói, đều từ kho npm chính thức. Tất cả nằm trong thư mục dự án, không cài vào hệ thống.

## Bản 0.2: thêm cá, app chứa nhiều con vật

- Hình và chuyển động của cá lấy từ `demo/fish-demo.html` (bản V3 đã duyệt). Chọn con vật trong menu cạnh đồng hồ, mỗi con nhớ màu riêng. Mặc định vẫn là mèo.
- Con trỏ là bong bóng, cùng kiểu với demo. "Cài hoa" chỉ có ở mèo.

| Bạn làm | Cá làm |
|---|---|
| Di chuột | Bơi theo; ở xa bơi nhanh hơn, tới gần thì chậm như demo |
| Click trái | Tạo gợn nước ở chỗ click, bơi tới rồi đắc ý |
| Click đúp | Lộn vòng tại chỗ |
| Để yên 1 giây / 6 giây | Lơ lửng / ngủ |
| Di chuột khi cá đang ngủ | Dậy, thổi bong bóng rồi bơi tiếp (thay cho phím M) |

Khác demo gốc: cá được uốn trên từng cột điểm ảnh thay vì 30 lát, vì ở cỡ nhỏ các lát bị lộ sọc dọc.

## Bản 0.3: mèo cuộn tròn theo bánh xe và nhận ra kiểu rê chuột

Hình và chuyển động lấy từ bản thử `cat-scroll-v8.html`, **trừ hai động tác "Rửa mặt & vệ sinh" và "Ngáp ngủ"**: phần vẽ của chúng cũng được gỡ khỏi demo trong repo.

| Bạn làm | Mèo làm |
|---|---|
| Cuộn chuột lên / xuống | Cuộn tròn, mỗi nấc lăn một vòng theo chiều cuộn; cuộn liên tục thì lăn liên tục |
| Rê chuột chậm | Rón rén |
| Rê nhanh rồi dừng | Phanh khi tới gần chấm |
| Xoay chuột thành vòng tròn | Chóng mặt |
| Di chuột khi mèo đang ngủ | Vươn vai, kêu "Meo!" rồi đuổi tiếp |

- **Đọc bánh xe:** cửa sổ con vật cho mọi thao tác xuyên qua nên không nhận được lệnh cuộn. App dùng Raw Input của Windows, đọc theo lô ở một luồng riêng. Không dùng "hook" chuột vì hook chen vào đường đi của chuột và có thể làm chuột trễ. Tắt đọc khi tạm dừng hoặc khi có app toàn màn hình.
- **Khác bản thử:** giữ Ctrl để phóng to thì mèo vẫn lăn, vì app không đọc bàn phím. Mèo ở xa thì vừa lăn vừa đuổi nhanh hơn và không lăn ra ngoài mép màn hình.
- **Tiếng meo:** giọng mèo con, tự tổng hợp nên không cần file ghi âm. Cao độ uốn hình vòm, miệng ngậm rồi mở ra khép lại (m-i-a-o-u), mỗi lần kêu hơi khác nhau. Chỉnh giọng ở hằng số `MEOW` trong demo rồi chạy `npm run sync`.

## Bản 0.4: cá có cảm xúc

Hình và chuyển động lấy từ bản thử `fish-cursor-v4.html`, giữ các chỉnh sửa đã có trong repo: bong bóng theo màu cá, uốn theo từng cột điểm ảnh, xoá vệt trắng quanh cá.

| Bạn làm | Cá làm |
|---|---|
| Cuộn xuống / lên | Lặn xuống / ngoi lên; cuộn dồn thì bị dòng nước cuốn |
| Nhấn giữ, rồi thả | Thổi bong bóng to dần, thả ra thì vỡ |
| Rê chuột nhanh | Bơi gấp, tới gần nơi thì hãm lại |
| Xoay chuột thành vòng tròn | Chóng mặt |
| Lắc chuột ngang, hoặc bấm liên tiếp bốn lần | Giật mình |
| Dừng chuột trên nút hoặc liên kết | Tò mò |
| Di chuột khi cá đang ngủ | Thức giấc, thổi bong bóng rồi bơi tiếp |
| Gọi cá lại sau khi tạm dừng, hoặc thoát app toàn màn hình | Mừng bạn trở lại |

Khác bản thử:

- **Kéo thả không tính là nhấn giữ:** chuột nhích quá 8 điểm trong 0,34 giây đầu thì cá vẫn bơi như thường, để bôi đen chữ hay kéo cửa sổ không làm cá thổi bong bóng.
- **Tò mò:** app không thấy được nút của ứng dụng khác nên dựa vào con trỏ hình bàn tay của Windows. Nút không đổi con trỏ thành bàn tay thì cá không nhận ra. Để yên 6 giây thì cá vẫn ngủ.
- **Dấu hỏi và lông mày đổi theo màu cá;** bản thử để màu xanh cho cả bốn màu.
- **Bỏ "Đợi bạn quay lại":** trong bản thử, dáng này hiện khi chuột rời trang web; trên màn hình Windows chuột không rời đi đâu cả. Phần vẽ vẫn còn trong demo.
