-- FoodSpot Relational Database Schema (MySQL / MariaDB)
-- Dùng để import trực tiếp vào phpMyAdmin / MySQL Workbench khi triển khai trên XAMPP hoặc máy chủ MySQL

CREATE DATABASE IF NOT EXISTS foodspot_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE foodspot_db;

CREATE TABLE IF NOT EXISTS categories (
    CategoryID   INT AUTO_INCREMENT PRIMARY KEY,
    CategoryName VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS areas (
    AreaID   INT AUTO_INCREMENT PRIMARY KEY,
    AreaName VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS places (
    PlaceID     INT AUTO_INCREMENT PRIMARY KEY,
    PlaceName   VARCHAR(150) NOT NULL,
    CategoryID  INT NOT NULL,
    AreaID      INT NOT NULL,
    Address     VARCHAR(255) NOT NULL,
    Phone       VARCHAR(40) DEFAULT 'Đang cập nhật',
    PriceMin    DECIMAL(10,0) NOT NULL DEFAULT 25000,
    PriceMax    DECIMAL(10,0) NOT NULL DEFAULT 50000,
    OpenHours   VARCHAR(60) DEFAULT '07:00 - 21:00',
    RatingAvg   DECIMAL(2,1) NOT NULL DEFAULT 4.5,
    ReviewCount INT NOT NULL DEFAULT 0,
    Featured    TINYINT(1) NOT NULL DEFAULT 0,
    ImageURL    VARCHAR(255) DEFAULT 'images/com-tam.jpg',
    MapLink     VARCHAR(255) DEFAULT '',
    Description TEXT,
    CreatedAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_places_category FOREIGN KEY (CategoryID) REFERENCES categories(CategoryID) ON UPDATE CASCADE,
    CONSTRAINT fk_places_area FOREIGN KEY (AreaID) REFERENCES areas(AreaID) ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS menu_items (
    ItemID      INT AUTO_INCREMENT PRIMARY KEY,
    PlaceID     INT NOT NULL,
    DishName    VARCHAR(150) NOT NULL,
    Price       DECIMAL(10,0) NOT NULL,
    IsSignature TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_menu_place FOREIGN KEY (PlaceID) REFERENCES places(PlaceID) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reviews (
    ReviewID     INT AUTO_INCREMENT PRIMARY KEY,
    PlaceID      INT NOT NULL,
    ReviewerName VARCHAR(100) NOT NULL,
    Stars        INT NOT NULL CHECK (Stars BETWEEN 1 AND 5),
    Comment      TEXT NOT NULL,
    CreatedAt    VARCHAR(30) NOT NULL,
    CONSTRAINT fk_reviews_place FOREIGN KEY (PlaceID) REFERENCES places(PlaceID) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS suggestions (
    SuggestionID INT AUTO_INCREMENT PRIMARY KEY,
    SenderName   VARCHAR(100) NOT NULL,
    Email        VARCHAR(120) NOT NULL,
    PlaceName    VARCHAR(150) NOT NULL,
    AreaName     VARCHAR(100) NOT NULL,
    Note         TEXT NOT NULL,
    CreatedAt    VARCHAR(30) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favorites (
    PlaceID   INT PRIMARY KEY,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fav_place FOREIGN KEY (PlaceID) REFERENCES places(PlaceID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Dữ liệu danh mục mẫu
INSERT IGNORE INTO categories (CategoryID, CategoryName) VALUES
(1, 'Đặc sản'),
(2, 'Quán ăn'),
(3, 'Ăn vặt'),
(4, 'Cà phê');

-- Dữ liệu khu vực mẫu
INSERT IGNORE INTO areas (AreaID, AreaName) VALUES
(1, 'TP. Trà Vinh'),
(2, 'TP. Vĩnh Long'),
(3, 'P. Long Châu'),
(4, 'P.1, Vĩnh Long'),
(5, 'P.4, Vĩnh Long'),
(6, 'Châu Thành'),
(7, 'Gần ĐH Trà Vinh'),
(8, 'P.2, Vĩnh Long');

-- Dữ liệu địa điểm mẫu
INSERT IGNORE INTO places (PlaceID, PlaceName, CategoryID, AreaID, Address, Phone, PriceMin, PriceMax, OpenHours, RatingAvg, ReviewCount, Featured, ImageURL, MapLink, Description) VALUES
(1, 'Bún Nước Lèo Cây Sung', 1, 1, 'Đường Nguyễn Đáng, Phường 6, TP. Trà Vinh', '0294 385 1234', 35000, 55000, '06:30 - 20:30', 4.9, 128, 1, 'images/bun-nuoc-leo.jpg', 'https://www.google.com/maps/search/?api=1&query=Bun+Nuoc+Leo+Cay+Sung+Tra+Vinh', 'Hương vị bún nước lèo truyền thống nấu từ mắm bò hóc, ngải bún thơm nồng kết hợp cá lóc đồng, tôm tươi và heo quay giòn bì.'),
(2, 'Bánh Xèo Miền Tây Cô Ba', 2, 2, 'Số 112 Phạm Thái Bường, Phường 4, TP. Vĩnh Long', '0270 382 4567', 30000, 70000, '10:00 - 21:30', 4.7, 94, 1, 'images/banh-xeo.jpg', 'https://www.google.com/maps/search/?api=1&query=Banh+Xeo+Pham+Thai+Buong+Vinh+Long', 'Bánh xèo vỏ vàng giòn rụm pha nước cốt dừa béo nhẹ, nhân tôm thịt, củ hũ dừa ăn kèm rổ rau vườn miền Tây đa dạng.'),
(3, 'Cà Phê Vườn Sông Cổ Chiên', 4, 3, 'Đường Bờ Kè Sông Cổ Chiên, P. Long Châu, TP. Vĩnh Long', '0918 456 789', 25000, 50000, '06:30 - 22:00', 4.8, 112, 1, 'images/ca-phe-song.jpg', 'https://www.google.com/maps/search/?api=1&query=Ca+Phe+Bo+Ke+Co+Chien+Vinh+Long', 'Không gian sân vườn thoáng mát ven sông Cổ Chiên, thích hợp học nhóm, làm việc và ngắm hoàng hôn miền sông nước.'),
(4, 'Bún Cá Châu Đốc Cô Tư', 1, 4, 'Số 28 Trưng Nữ Vương, Phường 1, TP. Vĩnh Long', '0939 221 334', 30000, 45000, '06:00 - 13:30', 4.7, 76, 0, 'images/bun-nuoc-leo.jpg', 'https://www.google.com/maps/search/?api=1&query=Trung+Nu+Vuong+Phuong+1+Vinh+Long', 'Nước dùng nấu nghệ tươi vàng ươm, cá lóc xào săn không tanh ăn kèm bông điên điển và rau muống bào.'),
(5, 'Cơm Tấm Sườn Bì Chả 68', 2, 5, 'Số 68 Phó Cơ Điều, Phường 4, TP. Vĩnh Long', '0907 889 112', 28000, 45000, '06:30 - 20:30', 4.6, 83, 0, 'images/com-tam.jpg', 'https://www.google.com/maps/search/?api=1&query=Pho+Co+Dieu+Phuong+4+Vinh+Long', 'Sườn nướng than hoa ướp mật ong mềm thơm, hạt cơm tấm tơi dẻo ăn cùng bì thính, chả trứng hấp và đồ chua.'),
(6, 'Bánh Canh Bến Có', 1, 6, 'Quốc lộ 53, Ấp Bến Có, Xã Nguyệt Hóa, Châu Thành, Trà Vinh', '0294 374 5688', 35000, 50000, '06:00 - 20:00', 4.8, 105, 0, 'images/hu-tieu.jpg', 'https://www.google.com/maps/search/?api=1&query=Banh+Canh+Ben+Co+Tra+Vinh', 'Món đặc sản nức tiếng Trà Vinh với sợi bánh canh bột gạo thủ công dai mềm, nước hầm xương ngọt thanh và thịt giò heo.'),
(7, 'Hủ Tiếu Mỹ Tho Sáu Đực', 2, 5, 'Đường 14 Tháng 9, Phường 4, TP. Vĩnh Long', '0912 340 556', 28000, 50000, '06:00 - 21:00', 4.6, 64, 0, 'images/hu-tieu.jpg', 'https://www.google.com/maps/search/?api=1&query=Hu+Tieu+Phuong+4+Vinh+Long', 'Sợi hủ tiếu dai đặc trưng, nước lèo hầm xương ống trong veo cùng thịt xá xíu, tôm sú, trứng cút và tóp mỡ hành phi.'),
(8, 'Bánh Tráng Trộn Chú Tư', 3, 7, 'Số 126 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh', '0988 654 321', 15000, 30000, '14:00 - 21:30', 4.5, 89, 0, 'images/banh-trang-tron.jpg', 'https://www.google.com/maps/search/?api=1&query=Dai+Hoc+Tra+Vinh+Nguyen+Thien+Thanh', 'Địa điểm ăn vặt quen thuộc của sinh viên ĐH Trà Vinh với bánh tráng dẻo trộn sốt tắc sa tế, khô bò, trứng cút và xoài bào.'),
(9, 'Chè Thái & Rau Câu Cô Út', 3, 8, 'Số 54 Lê Thái Tổ, Phường 2, TP. Vĩnh Long', '0945 112 908', 18000, 35000, '13:00 - 22:00', 4.7, 72, 0, 'images/banh-trang-tron.jpg', 'https://www.google.com/maps/search/?api=1&query=Le+Thai+To+Phuong+2+Vinh+Long', 'Chè Thái sầu riêng thơm béo ít ngọt, nhiều loại thạch nhà làm, rau câu dừa và trái cây tươi mát lạnh.'),
(10, 'Xiên Que Nướng Ngã Ba', 3, 1, 'Số 85 Phạm Ngũ Lão, Phường 1, TP. Trà Vinh', '0977 321 654', 20000, 50000, '16:00 - 22:30', 4.4, 51, 0, 'images/com-tam.jpg', 'https://www.google.com/maps/search/?api=1&query=Pham+Ngu+Lao+Phuong+1+Tra+Vinh', 'Đa dạng các món xiên nướng sa tế, cá viên chiên nước mắm, xúc xích phô mai giá sinh viên.'),
(11, 'Trà Sữa Mộc Trà Vĩnh Long', 4, 4, 'Số 42 Hoàng Thái Hiếu, Phường 1, TP. Vĩnh Long', '0909 554 778', 22000, 42000, '08:00 - 22:00', 4.6, 68, 0, 'images/ca-phe-song.jpg', 'https://www.google.com/maps/search/?api=1&query=Hoang+Thai+Hieu+Phuong+1+Vinh+Long', 'Trà sữa pha từ trà ô long rang đậm vị, trân châu đường đen nấu mới mỗi ngày cùng không gian học bài có wifi mạnh.'),
(12, 'Highlands Coffee Vincom', 4, 5, 'Tầng trệt Vincom Plaza, 55 Phạm Thái Bường, P.4, TP. Vĩnh Long', '0270 730 0123', 35000, 65000, '07:00 - 22:30', 4.5, 140, 0, 'images/ca-phe-song.jpg', 'https://www.google.com/maps/search/?api=1&query=Vincom+Plaza+Vinh+Long', 'Không gian máy lạnh hiện đại ngay trung tâm thương mại, thích hợp gặp gỡ bạn bè, trao đổi công việc và học tập.');
