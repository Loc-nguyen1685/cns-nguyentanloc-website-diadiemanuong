# FoodSpot — Website Hỗ Trợ Tìm Kiếm Địa Điểm Ăn Uống (MySQL Version)

Đồ án Cơ sở ngành — Khoa Công nghệ thông tin, Trường Kỹ thuật và Công nghệ (ĐH Trà Vinh).
- **Sinh viên thực hiện:** Nguyễn Tấn Lộc (Lớp: DA24TTA — MSSV: 110124107)
- **Giảng viên hướng dẫn:** Võ Thành C

## 1. Cấu trúc thư mục
- `server.py`: Máy chủ web Python tích hợp REST API kết nối trực tiếp **MySQL (`foodspot_db`)**.
- `db_config.json`: Cấu hình kết nối MySQL (mặc định khớp XAMPP: `127.0.0.1:3306`, `user: root`, `password: ""`, `database: foodspot_db`).
- `requirements.txt`: Danh sách thư viện (`pymysql`).
- `database/schema_mysql.sql`: Lược đồ & dữ liệu mẫu cho MySQL / phpMyAdmin (gồm 7 bảng quan hệ: `categories`, `areas`, `places`, `menu_items`, `reviews`, `suggestions`, `favorites`).
- `index.html`, `places.html`, `detail.html`, `favorites.html`, `about.html`, `contact.html`, `admin.html`, `css/`, `js/`, `images/`.

## 2. Cách chạy trên Visual Studio Code (VS Code) với MySQL
1. **Bật MySQL:** Mở **XAMPP Control Panel** → bấm **Start** ở dòng **MySQL** (hoặc bật MySQL Server trên máy; nếu MySQL có mật khẩu riêng thì sửa mục `"password"` trong file `db_config.json`).
2. **Mở dự án trong VS Code:** File → Open Folder → chọn thư mục `foodspot-web`.
3. **Cài thư viện kết nối MySQL (chỉ chạy 1 lần):** Mở Terminal trong VS Code (`Ctrl + ~`) và chạy:
   ```bash
   pip install pymysql
   ```
4. **Chạy website:**
   ```bash
   python server.py
   ```
   *(Máy chủ sẽ tự động tạo CSDL `foodspot_db`, tạo 7 bảng và nạp 12 quán mẫu nếu chưa có!)*
5. Mở trình duyệt truy cập: `http://localhost:8000`
   Có thể mở `http://localhost/phpmyadmin` trong XAMPP để kiểm tra trực tiếp dữ liệu lưu trong database `foodspot_db`.
