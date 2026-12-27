-- FoodSpot Relational Database Schema (SQLite 3)
-- Phù hợp với mô hình quan hệ 6 bảng + bảng Favorites lưu trạng thái yêu thích

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS categories (
    CategoryID   INTEGER PRIMARY KEY AUTOINCREMENT,
    CategoryName TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS areas (
    AreaID   INTEGER PRIMARY KEY AUTOINCREMENT,
    AreaName TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS places (
    PlaceID     INTEGER PRIMARY KEY AUTOINCREMENT,
    PlaceName   TEXT NOT NULL,
    CategoryID  INTEGER NOT NULL,
    AreaID      INTEGER NOT NULL,
    Address     TEXT NOT NULL,
    Phone       TEXT DEFAULT 'Đang cập nhật',
    PriceMin    INTEGER NOT NULL DEFAULT 25000,
    PriceMax    INTEGER NOT NULL DEFAULT 50000,
    OpenHours   TEXT DEFAULT '07:00 - 21:00',
    RatingAvg   REAL NOT NULL DEFAULT 4.5,
    ReviewCount INTEGER NOT NULL DEFAULT 0,
    Featured    INTEGER NOT NULL DEFAULT 0,
    ImageURL    TEXT DEFAULT 'images/com-tam.jpg',
    MapLink     TEXT DEFAULT '',
    Description TEXT DEFAULT '',
    CreatedAt   TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (CategoryID) REFERENCES categories(CategoryID) ON UPDATE CASCADE,
    FOREIGN KEY (AreaID) REFERENCES areas(AreaID) ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS menu_items (
    ItemID      INTEGER PRIMARY KEY AUTOINCREMENT,
    PlaceID     INTEGER NOT NULL,
    DishName    TEXT NOT NULL,
    Price       INTEGER NOT NULL,
    IsSignature INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (PlaceID) REFERENCES places(PlaceID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reviews (
    ReviewID     INTEGER PRIMARY KEY AUTOINCREMENT,
    PlaceID      INTEGER NOT NULL,
    ReviewerName TEXT NOT NULL,
    Stars        INTEGER NOT NULL CHECK (Stars BETWEEN 1 AND 5),
    Comment      TEXT NOT NULL,
    CreatedAt    TEXT NOT NULL,
    FOREIGN KEY (PlaceID) REFERENCES places(PlaceID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS suggestions (
    SuggestionID INTEGER PRIMARY KEY AUTOINCREMENT,
    SenderName   TEXT NOT NULL,
    Email        TEXT NOT NULL,
    PlaceName    TEXT NOT NULL,
    AreaName     TEXT NOT NULL,
    Note         TEXT NOT NULL,
    CreatedAt    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
    PlaceID   INTEGER PRIMARY KEY,
    CreatedAt TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (PlaceID) REFERENCES places(PlaceID) ON DELETE CASCADE
);
