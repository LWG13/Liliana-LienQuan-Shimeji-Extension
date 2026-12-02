# Liliana Shimeji Extension

Tiện ích trình duyệt nhân vật tương tác **Liliana** (lấy cảm hứng từ Liên Quân Mobile) với hoạt ảnh 2D nhiều khung hình các trạng thái hành động cùng hiệu ứng âm thanh.

<p align="center">
  <img src="./assets/demo.png" width="500">
</p>

## Tính năng chính

* **Hoạt ảnh nhân vật 2D mượt mà:** Hỗ trợ nhiều khung hình cho các trạng thái như di chuyển/đi bộ, ngồi thư giãn, vẫy tay (`handWave`), ngủ (`sleep`), thức dậy (`waking`) cùng chuyển động tai.

* **Âm thanh & tương tác:** Tích hợp thư mục âm thanh (`sound`) và bảng điều khiển tiện ích qua `popup.html` / `popup.js`.
* **Tùy chỉnh dễ dàng:** Tổ chức tách biệt mã nguồn tiện ích và bộ tài nguyên (`asset`) để thuận tiện thêm khung hình hoặc cập nhật trạng thái mới.

## Cấu trúc thư mục dự án

```text
LilianaShimeji/
├── asset/
│   ├── handWave/     # Bộ ảnh khung hình hành động vẫy tay
│   ├── sleep/        # Bộ ảnh khung hình trạng thái ngủ
│   ├── sound/        # Tệp âm thanh hiệu ứng
│   └── waking/       # Bộ ảnh khung hình trạng thái thức dậy
├── manifest.json     # Cấu hình tiện ích trình duyệt
├── popup.html        # Giao diện popup điều khiển
└── popup.js          # Logic xử lý giao diện và điều khiển tiện ích
```

*(Lưu ý: Cập nhật tên các file script chính hoặc đường dẫn thư mục thực tế trong `manifest.json` nếu dự án của bạn có bổ sung thêm file mới.)*

## Hướng dẫn cài đặt (Chế độ nhà phát triển)

1. Tải hoặc clone kho mã nguồn về máy và giải nén (nếu đang ở dạng `.zip`), đảm bảo thư mục gốc chứa trực tiếp file `manifest.json`.
2. Mở trình duyệt hỗ trợ tiện ích (Chrome, Edge, Brave, Cốc Cốc...) và truy cập trang quản lý tiện ích (ví dụ: `chrome://extensions/`).
3. Bật **Chế độ dành cho nhà phát triển (Developer mode)**.
4. Chọn **Tải tiện ích đã giải nén (Load unpacked)** và trỏ tới thư mục chứa `manifest.json`.
5. Nhấn vào biểu tượng tiện ích trên thanh công cụ để mở popup và tương tác với Liliana.
