# FoodSpot — Website Hỗ Trợ Tìm Kiếm Địa Điểm Ăn Uống (SQL Version)

Đồ án Cơ sở ngành — Khoa Công nghệ thông tin, Trường Kỹ thuật và Công nghệ (ĐH Trà Vinh).
- **Sinh viên thực hiện:** Nguyễn Tấn Lộc (Lớp: DA24TTA — MSSV: 110124107)
- **Giảng viên hướng dẫn:** Võ Thành C

## 1. Cấu trúc thư mục
- `server.py`: Máy chủ web Python 3 tích hợp REST API kết nối **SQLite 3** (`database/foodspot.db`), không cần cài thêm thư viện ngoài.
- `database/schema_sqlite.sql`: Lược đồ CSDL quan hệ cho SQLite 3 (tự động khởi tạo và nạp dữ liệu mẫu khi chạy `server.py`).
- `database/schema_mysql.sql`: Lược đồ & dữ liệu mẫu tương thích MySQL/MariaDB (có thể import vào phpMyAdmin / MySQL Workbench).
- `index.html`, `places.html`, `detail.html`, `favorites.html`, `about.html`, `contact.html`, `admin.html`: Các trang giao diện.
- `css/style.css`, `js/data.js`, `js/app.js`, `images/`: Tài nguyên giao diện và hình ảnh.

## 2. Cách chạy website có kết nối SQL
```bash
cd foodspot-web
python3 server.py
```
Sau đó mở trình duyệt truy cập: `http://localhost:8000`

Các API SQL đang hoạt động:
- `GET /api/health` — Kiểm tra kết nối CSDL và thống kê số dòng từng bảng
- `GET /api/places`, `POST /api/places`, `PUT /api/places/:id`, `DELETE /api/places/:id` — CRUD bảng `places` (liên kết khóa ngoại `categories`, `areas`, `menu_items`)
- `GET /api/places/:id`, `POST /api/places/:id/reviews` — Xem chi tiết, gửi đánh giá vào bảng `reviews` và tự động cập nhật `RatingAvg`
- `GET /api/favorites`, `POST /api/favorites/toggle`, `DELETE /api/favorites` — Lưu địa điểm yêu thích vào bảng `favorites`
- `GET /api/suggestions`, `POST /api/suggestions` — Lưu đề xuất quán mới vào bảng `suggestions`
