#!/usr/bin/env python3
"""
FoodSpot Web Server + SQLite SQL Backend
Chạy bằng Python 3 chuẩn (không cần cài thêm thư viện ngoài):
    python3 server.py
Mặc định phục vụ tại: http://localhost:8000
"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, quote_plus
import json
import os
import re
import sqlite3
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_DIR = os.path.join(BASE_DIR, "database")
DB_PATH = os.path.join(DB_DIR, "foodspot.db")
SCHEMA_PATH = os.path.join(DB_DIR, "schema_sqlite.sql")
DATA_JS_PATH = os.path.join(BASE_DIR, "js", "data.js")
PORT = int(os.environ.get("PORT", "8000"))

SEED_PLACES = [
    {
        "id": 1,
        "name": "Bún Nước Lèo Cây Sung",
        "category": "Đặc sản",
        "area": "TP. Trà Vinh",
        "address": "Đường Nguyễn Đáng, Phường 6, TP. Trà Vinh",
        "phone": "0294 385 1234",
        "priceMin": 35000,
        "priceMax": 55000,
        "openHours": "06:30 - 20:30",
        "rating": 4.9,
        "reviewCount": 128,
        "featured": True,
        "image": "images/bun-nuoc-leo.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Bun+Nuoc+Leo+Cay+Sung+Tra+Vinh",
        "description": "Hương vị bún nước lèo truyền thống nấu từ mắm bò hóc, ngải bún thơm nồng kết hợp cá lóc đồng, tôm tươi và heo quay giòn bì.",
        "menu": [
            {"dish": "Bún nước lèo đầy đủ (cá lóc, tôm, heo quay)", "price": 45000, "signature": True},
            {"dish": "Bún nước lèo đặc biệt (thêm chả giò & đầu cá)", "price": 55000, "signature": True},
            {"dish": "Bún nước lèo thường (cá lóc đồng)", "price": 35000, "signature": False},
            {"dish": "Bánh cống ăn kèm (1 cái)", "price": 15000, "signature": False},
            {"dish": "Trà đá / Nước sâm lạnh", "price": 8000, "signature": False},
        ],
    },
    {
        "id": 2,
        "name": "Bánh Xèo Miền Tây Cô Ba",
        "category": "Quán ăn",
        "area": "TP. Vĩnh Long",
        "address": "Số 112 Phạm Thái Bường, Phường 4, TP. Vĩnh Long",
        "phone": "0270 382 4567",
        "priceMin": 30000,
        "priceMax": 70000,
        "openHours": "10:00 - 21:30",
        "rating": 4.7,
        "reviewCount": 94,
        "featured": True,
        "image": "images/banh-xeo.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Banh+Xeo+Pham+Thai+Buong+Vinh+Long",
        "description": "Bánh xèo vỏ vàng giòn rụm pha nước cốt dừa béo nhẹ, nhân tôm thịt, củ hũ dừa ăn kèm rổ rau vườn miền Tây đa dạng.",
        "menu": [
            {"dish": "Bánh xèo tôm thịt củ hũ dừa", "price": 45000, "signature": True},
            {"dish": "Bánh xèo hải sản đặc biệt", "price": 65000, "signature": True},
            {"dish": "Bánh khọt nhân tôm (8 cái)", "price": 35000, "signature": False},
            {"dish": "Rau sống & nước mắm thêm", "price": 10000, "signature": False},
        ],
    },
    {
        "id": 3,
        "name": "Cà Phê Vườn Sông Cổ Chiên",
        "category": "Cà phê",
        "area": "P. Long Châu",
        "address": "Đường Bờ Kè Sông Cổ Chiên, P. Long Châu, TP. Vĩnh Long",
        "phone": "0918 456 789",
        "priceMin": 25000,
        "priceMax": 50000,
        "openHours": "06:30 - 22:00",
        "rating": 4.8,
        "reviewCount": 112,
        "featured": True,
        "image": "images/ca-phe-song.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Ca+Phe+Bo+Ke+Co+Chien+Vinh+Long",
        "description": "Không gian sân vườn thoáng mát ven sông Cổ Chiên, thích hợp học nhóm, làm việc và ngắm hoàng hôn miền sông nước.",
        "menu": [
            {"dish": "Cà phê sữa đá truyền thống (phin)", "price": 25000, "signature": True},
            {"dish": "Bạc xỉu kem muối", "price": 35000, "signature": True},
            {"dish": "Trà đào cam sả", "price": 38000, "signature": False},
            {"dish": "Sinh tố dừa sáp dầm", "price": 45000, "signature": False},
        ],
    },
    {
        "id": 4,
        "name": "Bún Cá Châu Đốc Cô Tư",
        "category": "Đặc sản",
        "area": "P.1, Vĩnh Long",
        "address": "Số 28 Trưng Nữ Vương, Phường 1, TP. Vĩnh Long",
        "phone": "0939 221 334",
        "priceMin": 30000,
        "priceMax": 45000,
        "openHours": "06:00 - 13:30",
        "rating": 4.7,
        "reviewCount": 76,
        "featured": False,
        "image": "images/bun-nuoc-leo.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Trung+Nu+Vuong+Phuong+1+Vinh+Long",
        "description": "Nước dùng nấu nghệ tươi vàng ươm, cá lóc xào săn không tanh ăn kèm bông điên điển và rau muống bào.",
        "menu": [
            {"dish": "Bún cá lóc tô thường", "price": 30000, "signature": True},
            {"dish": "Bún cá đầu cá đặc biệt", "price": 45000, "signature": True},
            {"dish": "Chả cá thác lác thêm", "price": 15000, "signature": False},
        ],
    },
    {
        "id": 5,
        "name": "Cơm Tấm Sườn Bì Chả 68",
        "category": "Quán ăn",
        "area": "P.4, Vĩnh Long",
        "address": "Số 68 Phó Cơ Điều, Phường 4, TP. Vĩnh Long",
        "phone": "0907 889 112",
        "priceMin": 28000,
        "priceMax": 45000,
        "openHours": "06:30 - 20:30",
        "rating": 4.6,
        "reviewCount": 83,
        "featured": False,
        "image": "images/com-tam.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Pho+Co+Dieu+Phuong+4+Vinh+Long",
        "description": "Sườn nướng than hoa ướp mật ong mềm thơm, hạt cơm tấm tơi dẻo ăn cùng bì thính, chả trứng hấp và đồ chua.",
        "menu": [
            {"dish": "Cơm tấm sườn nướng", "price": 28000, "signature": False},
            {"dish": "Cơm tấm sườn bì chả đầy đủ", "price": 40000, "signature": True},
            {"dish": "Cơm tấm sườn ốp la + lạp xưởng", "price": 45000, "signature": True},
            {"dish": "Canh khổ qua dồn thịt", "price": 12000, "signature": False},
        ],
    },
    {
        "id": 6,
        "name": "Bánh Canh Bến Có",
        "category": "Đặc sản",
        "area": "Châu Thành",
        "address": "Quốc lộ 53, Ấp Bến Có, Xã Nguyệt Hóa, Châu Thành, Trà Vinh",
        "phone": "0294 374 5688",
        "priceMin": 35000,
        "priceMax": 50000,
        "openHours": "06:00 - 20:00",
        "rating": 4.8,
        "reviewCount": 105,
        "featured": False,
        "image": "images/hu-tieu.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Banh+Canh+Ben+Co+Tra+Vinh",
        "description": "Món đặc sản nức tiếng Trà Vinh với sợi bánh canh bột gạo thủ công dai mềm, nước hầm xương ngọt thanh và thịt giò heo.",
        "menu": [
            {"dish": "Bánh canh thịt nạc lòng", "price": 35000, "signature": False},
            {"dish": "Bánh canh giò heo đặc biệt", "price": 45000, "signature": True},
            {"dish": "Bánh canh tô lớn thập cẩm", "price": 50000, "signature": True},
        ],
    },
    {
        "id": 7,
        "name": "Hủ Tiếu Mỹ Tho Sáu Đực",
        "category": "Quán ăn",
        "area": "P.4, Vĩnh Long",
        "address": "Đường 14 Tháng 9, Phường 4, TP. Vĩnh Long",
        "phone": "0912 340 556",
        "priceMin": 28000,
        "priceMax": 50000,
        "openHours": "06:00 - 21:00",
        "rating": 4.6,
        "reviewCount": 64,
        "featured": False,
        "image": "images/hu-tieu.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Hu+Tieu+Phuong+4+Vinh+Long",
        "description": "Sợi hủ tiếu dai đặc trưng, nước lèo hầm xương ống trong veo cùng thịt xá xíu, tôm sú, trứng cút và tóp mỡ hành phi.",
        "menu": [
            {"dish": "Hủ tiếu nước / khô truyền thống", "price": 32000, "signature": True},
            {"dish": "Hủ tiếu thập cẩm đặc biệt", "price": 48000, "signature": True},
            {"dish": "Hoành thánh xá xíu", "price": 35000, "signature": False},
        ],
    },
    {
        "id": 8,
        "name": "Bánh Tráng Trộn Chú Tư",
        "category": "Ăn vặt",
        "area": "Gần ĐH Trà Vinh",
        "address": "Số 126 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh",
        "phone": "0988 654 321",
        "priceMin": 15000,
        "priceMax": 30000,
        "openHours": "14:00 - 21:30",
        "rating": 4.5,
        "reviewCount": 89,
        "featured": False,
        "image": "images/banh-trang-tron.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Dai+Hoc+Tra+Vinh+Nguyen+Thien+Thanh",
        "description": "Địa điểm ăn vặt quen thuộc của sinh viên ĐH Trà Vinh với bánh tráng dẻo trộn sốt tắc sa tế, khô bò, trứng cút và xoài bào.",
        "menu": [
            {"dish": "Bánh tráng trộn thập cẩm", "price": 20000, "signature": True},
            {"dish": "Bánh tráng cuộn bơ trứng cút", "price": 25000, "signature": True},
            {"dish": "Trà tắc khổng lồ", "price": 15000, "signature": False},
        ],
    },
    {
        "id": 9,
        "name": "Chè Thái & Rau Câu Cô Út",
        "category": "Ăn vặt",
        "area": "P.2, Vĩnh Long",
        "address": "Số 54 Lê Thái Tổ, Phường 2, TP. Vĩnh Long",
        "phone": "0945 112 908",
        "priceMin": 18000,
        "priceMax": 35000,
        "openHours": "13:00 - 22:00",
        "rating": 4.7,
        "reviewCount": 72,
        "featured": False,
        "image": "images/banh-trang-tron.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Le+Thai+To+Phuong+2+Vinh+Long",
        "description": "Chè Thái sầu riêng thơm béo ít ngọt, nhiều loại thạch nhà làm, rau câu dừa và trái cây tươi mát lạnh.",
        "menu": [
            {"dish": "Chè Thái sầu riêng đặc biệt", "price": 28000, "signature": True},
            {"dish": "Chè khúc bạch hạnh nhân", "price": 25000, "signature": False},
            {"dish": "Rau câu phô mai cà phê", "price": 18000, "signature": False},
        ],
    },
    {
        "id": 10,
        "name": "Xiên Que Nướng Ngã Ba",
        "category": "Ăn vặt",
        "area": "TP. Trà Vinh",
        "address": "Số 85 Phạm Ngũ Lão, Phường 1, TP. Trà Vinh",
        "phone": "0977 321 654",
        "priceMin": 20000,
        "priceMax": 50000,
        "openHours": "16:00 - 22:30",
        "rating": 4.4,
        "reviewCount": 51,
        "featured": False,
        "image": "images/com-tam.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Pham+Ngu+Lao+Phuong+1+Tra+Vinh",
        "description": "Đa dạng các món xiên nướng sa tế, cá viên chiên nước mắm, xúc xích phô mai giá sinh viên.",
        "menu": [
            {"dish": "Combo xiên nướng 5 cây", "price": 35000, "signature": True},
            {"dish": "Cá viên chiên mắm tỏi", "price": 25000, "signature": False},
            {"dish": "Bắp xào tôm khô bơ", "price": 20000, "signature": False},
        ],
    },
    {
        "id": 11,
        "name": "Trà Sữa Mộc Trà Vĩnh Long",
        "category": "Cà phê",
        "area": "P.1, Vĩnh Long",
        "address": "Số 42 Hoàng Thái Hiếu, Phường 1, TP. Vĩnh Long",
        "phone": "0909 554 778",
        "priceMin": 22000,
        "priceMax": 42000,
        "openHours": "08:00 - 22:00",
        "rating": 4.6,
        "reviewCount": 68,
        "featured": False,
        "image": "images/ca-phe-song.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Hoang+Thai+Hieu+Phuong+1+Vinh+Long",
        "description": "Trà sữa pha từ trà ô long rang đậm vị, trân châu đường đen nấu mới mỗi ngày cùng không gian học bài có wifi mạnh.",
        "menu": [
            {"dish": "Trà sữa ô long trân châu đen", "price": 28000, "signature": True},
            {"dish": "Trà olong kem cheese", "price": 35000, "signature": True},
            {"dish": "Sữa tươi trân châu đường đen", "price": 32000, "signature": False},
        ],
    },
    {
        "id": 12,
        "name": "Highlands Coffee Vincom",
        "category": "Cà phê",
        "area": "P.4, Vĩnh Long",
        "address": "Tầng trệt Vincom Plaza, 55 Phạm Thái Bường, P.4, TP. Vĩnh Long",
        "phone": "0270 730 0123",
        "priceMin": 35000,
        "priceMax": 65000,
        "openHours": "07:00 - 22:30",
        "rating": 4.5,
        "reviewCount": 140,
        "featured": False,
        "image": "images/ca-phe-song.jpg",
        "mapLink": "https://www.google.com/maps/search/?api=1&query=Vincom+Plaza+Vinh+Long",
        "description": "Không gian máy lạnh hiện đại ngay trung tâm thương mại, thích hợp gặp gỡ bạn bè, trao đổi công việc và học tập.",
        "menu": [
            {"dish": "Phin Sữa Đá", "price": 35000, "signature": True},
            {"dish": "Trà Sen Vàng (Củ Năng)", "price": 45000, "signature": True},
            {"dish": "Freeze Trà Xanh", "price": 55000, "signature": False},
        ],
    },
]

SEED_REVIEWS = {
    1: [
        {"author": "Minh Quân", "stars": 5, "comment": "Nước lèo đậm đà, cá lóc tươi, giá hợp lý cho sinh viên.", "date": "12/06/2026"},
        {"author": "Ngọc Hân", "stars": 4, "comment": "Quán sạch sẽ, phục vụ nhanh, buổi sáng hơi đông khách.", "date": "10/06/2026"},
    ],
    2: [
        {"author": "Hoàng Nam", "stars": 5, "comment": "Bánh xèo giòn lâu, rau tươi nhiều loại, nước mắm pha vừa miệng.", "date": "14/06/2026"},
    ],
    3: [
        {"author": "Thanh Trúc", "stars": 5, "comment": "View sông cực mát, cà phê sữa đá ngon, ngồi học nhóm rất thoải mái.", "date": "15/06/2026"},
    ],
}

DEFAULT_IMAGE_BY_CAT = {
    "Đặc sản": "images/bun-nuoc-leo.jpg",
    "Quán ăn": "images/banh-xeo.jpg",
    "Ăn vặt": "images/banh-trang-tron.jpg",
    "Cà phê": "images/ca-phe-song.jpg",
}


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def get_or_create_category(conn, name):
    name = (name or "Quán ăn").strip()
    row = conn.execute("SELECT CategoryID FROM categories WHERE CategoryName = ?", (name,)).fetchone()
    if row:
        return row["CategoryID"]
    cur = conn.execute("INSERT INTO categories (CategoryName) VALUES (?)", (name,))
    return cur.lastrowid


def get_or_create_area(conn, name):
    name = (name or "TP. Vĩnh Long").strip()
    row = conn.execute("SELECT AreaID FROM areas WHERE AreaName = ?", (name,)).fetchone()
    if row:
        return row["AreaID"]
    cur = conn.execute("INSERT INTO areas (AreaName) VALUES (?)", (name,))
    return cur.lastrowid


def init_db():
    os.makedirs(DB_DIR, exist_ok=True)
    with get_conn() as conn:
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            conn.executescript(f.read())

        existing = conn.execute("SELECT COUNT(*) AS cnt FROM places").fetchone()["cnt"]
        if existing == 0:
            for p in SEED_PLACES:
                cat_id = get_or_create_category(conn, p["category"])
                area_id = get_or_create_area(conn, p["area"])
                conn.execute(
                    """
                    INSERT INTO places (
                        PlaceID, PlaceName, CategoryID, AreaID, Address, Phone,
                        PriceMin, PriceMax, OpenHours, RatingAvg, ReviewCount,
                        Featured, ImageURL, MapLink, Description
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        p["id"],
                        p["name"],
                        cat_id,
                        area_id,
                        p["address"],
                        p["phone"],
                        p["priceMin"],
                        p["priceMax"],
                        p["openHours"],
                        p["rating"],
                        p["reviewCount"],
                        1 if p["featured"] else 0,
                        p["image"],
                        p["mapLink"],
                        p["description"],
                    ),
                )
                for m in p.get("menu", []):
                    conn.execute(
                        "INSERT INTO menu_items (PlaceID, DishName, Price, IsSignature) VALUES (?, ?, ?, ?)",
                        (p["id"], m["dish"], m["price"], 1 if m.get("signature") else 0),
                    )

            for pid, revs in SEED_REVIEWS.items():
                for r in revs:
                    conn.execute(
                        "INSERT INTO reviews (PlaceID, ReviewerName, Stars, Comment, CreatedAt) VALUES (?, ?, ?, ?, ?)",
                        (pid, r["author"], r["stars"], r["comment"], r["date"]),
                    )
        conn.commit()


def serialize_place(conn, row):
    pid = row["PlaceID"]
    menu_rows = conn.execute(
        "SELECT ItemID, DishName, Price, IsSignature FROM menu_items WHERE PlaceID = ? ORDER BY IsSignature DESC, ItemID ASC",
        (pid,),
    ).fetchall()
    return {
        "id": pid,
        "name": row["PlaceName"],
        "category": row["CategoryName"],
        "area": row["AreaName"],
        "address": row["Address"],
        "phone": row["Phone"],
        "priceMin": row["PriceMin"],
        "priceMax": row["PriceMax"],
        "openHours": row["OpenHours"],
        "rating": float(row["RatingAvg"]),
        "reviewCount": int(row["ReviewCount"]),
        "featured": bool(row["Featured"]),
        "image": row["ImageURL"],
        "mapLink": row["MapLink"],
        "description": row["Description"],
        "menu": [
            {"id": m["ItemID"], "dish": m["DishName"], "price": m["Price"], "signature": bool(m["IsSignature"])}
            for m in menu_rows
        ],
    }


def query_places(conn):
    rows = conn.execute(
        """
        SELECT p.*, c.CategoryName, a.AreaName
        FROM places p
        JOIN categories c ON p.CategoryID = c.CategoryID
        JOIN areas a ON p.AreaID = a.AreaID
        ORDER BY CASE WHEN p.PlaceID > 12 THEN 0 ELSE 1 END, p.PlaceID ASC
        """
    ).fetchall()
    return [serialize_place(conn, r) for r in rows]


class FoodSpotHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", 0))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            with get_conn() as conn:
                counts = {
                    "places": conn.execute("SELECT COUNT(*) FROM places").fetchone()[0],
                    "categories": conn.execute("SELECT COUNT(*) FROM categories").fetchone()[0],
                    "areas": conn.execute("SELECT COUNT(*) FROM areas").fetchone()[0],
                    "menu_items": conn.execute("SELECT COUNT(*) FROM menu_items").fetchone()[0],
                    "reviews": conn.execute("SELECT COUNT(*) FROM reviews").fetchone()[0],
                    "favorites": conn.execute("SELECT COUNT(*) FROM favorites").fetchone()[0],
                    "suggestions": conn.execute("SELECT COUNT(*) FROM suggestions").fetchone()[0],
                }
            return self.send_json(200, {"ok": True, "engine": "SQLite 3", "db": "database/foodspot.db", "counts": counts})

        if path == "/api/places":
            with get_conn() as conn:
                return self.send_json(200, query_places(conn))

        m_place = re.match(r"^/api/places/(\d+)$", path)
        if m_place:
            pid = int(m_place.group(1))
            with get_conn() as conn:
                row = conn.execute(
                    """
                    SELECT p.*, c.CategoryName, a.AreaName
                    FROM places p
                    JOIN categories c ON p.CategoryID = c.CategoryID
                    JOIN areas a ON p.AreaID = a.AreaID
                    WHERE p.PlaceID = ?
                    """,
                    (pid,),
                ).fetchone()
                if not row:
                    return self.send_json(404, {"error": "Không tìm thấy địa điểm"})
                place = serialize_place(conn, row)
                revs = conn.execute(
                    "SELECT ReviewID, ReviewerName, Stars, Comment, CreatedAt FROM reviews WHERE PlaceID = ? ORDER BY ReviewID DESC",
                    (pid,),
                ).fetchall()
                place["reviews"] = [
                    {
                        "id": r["ReviewID"],
                        "author": r["ReviewerName"],
                        "stars": int(r["Stars"]),
                        "comment": r["Comment"],
                        "date": r["CreatedAt"],
                    }
                    for r in revs
                ]
                return self.send_json(200, place)

        m_rev = re.match(r"^/api/places/(\d+)/reviews$", path)
        if m_rev:
            pid = int(m_rev.group(1))
            with get_conn() as conn:
                revs = conn.execute(
                    "SELECT ReviewID, ReviewerName, Stars, Comment, CreatedAt FROM reviews WHERE PlaceID = ? ORDER BY ReviewID DESC",
                    (pid,),
                ).fetchall()
                return self.send_json(
                    200,
                    [
                        {
                            "id": r["ReviewID"],
                            "author": r["ReviewerName"],
                            "stars": int(r["Stars"]),
                            "comment": r["Comment"],
                            "date": r["CreatedAt"],
                        }
                        for r in revs
                    ],
                )

        if path == "/api/favorites":
            with get_conn() as conn:
                rows = conn.execute("SELECT PlaceID FROM favorites ORDER BY CreatedAt DESC").fetchall()
                return self.send_json(200, [int(r["PlaceID"]) for r in rows])

        if path == "/api/suggestions":
            with get_conn() as conn:
                rows = conn.execute(
                    "SELECT SuggestionID, SenderName, Email, PlaceName, AreaName, Note, CreatedAt FROM suggestions ORDER BY SuggestionID DESC"
                ).fetchall()
                return self.send_json(
                    200,
                    [
                        {
                            "id": r["SuggestionID"],
                            "sender": r["SenderName"],
                            "email": r["Email"],
                            "placeName": r["PlaceName"],
                            "area": r["AreaName"],
                            "note": r["Note"],
                            "date": r["CreatedAt"],
                        }
                        for r in rows
                    ],
                )

        # Phục vụ các tệp tĩnh HTML/CSS/JS/Images
        return super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        data = self.read_json_body()

        if path == "/api/places":
            name = (data.get("name") or "").strip()
            cat = (data.get("category") or "Quán ăn").strip()
            area = (data.get("area") or "TP. Vĩnh Long").strip()
            address = (data.get("address") or "").strip()
            if not name or not address:
                return self.send_json(400, {"error": "Thiếu tên địa điểm hoặc địa chỉ"})

            price_min = int(data.get("priceMin") or 25000)
            price_max = int(data.get("priceMax") or 50000)
            open_hours = (data.get("openHours") or "07:00 - 21:00").strip()
            desc = (data.get("description") or "Địa điểm ăn uống mới được thêm vào hệ thống.").strip()
            phone = (data.get("phone") or "Đang cập nhật").strip()
            image = data.get("image") or DEFAULT_IMAGE_BY_CAT.get(cat, "images/com-tam.jpg")
            map_link = data.get("mapLink") or f"https://www.google.com/maps/search/?api=1&query={quote_plus(name + ' ' + area)}"

            with get_conn() as conn:
                cat_id = get_or_create_category(conn, cat)
                area_id = get_or_create_area(conn, area)
                cur = conn.execute(
                    """
                    INSERT INTO places (
                        PlaceName, CategoryID, AreaID, Address, Phone,
                        PriceMin, PriceMax, OpenHours, RatingAvg, ReviewCount,
                        Featured, ImageURL, MapLink, Description
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 4.5, 0, 1, ?, ?, ?)
                    """,
                    (name, cat_id, area_id, address, phone, price_min, price_max, open_hours, image, map_link, desc),
                )
                new_id = cur.lastrowid
                for m in data.get("menu", []):
                    conn.execute(
                        "INSERT INTO menu_items (PlaceID, DishName, Price, IsSignature) VALUES (?, ?, ?, ?)",
                        (new_id, m["dish"], int(m["price"]), 1 if m.get("signature") else 0),
                    )
                conn.commit()
                row = conn.execute(
                    """
                    SELECT p.*, c.CategoryName, a.AreaName
                    FROM places p
                    JOIN categories c ON p.CategoryID = c.CategoryID
                    JOIN areas a ON p.AreaID = a.AreaID
                    WHERE p.PlaceID = ?
                    """,
                    (new_id,),
                ).fetchone()
                return self.send_json(201, serialize_place(conn, row))

        m_rev = re.match(r"^/api/places/(\d+)/reviews$", path)
        if m_rev:
            pid = int(m_rev.group(1))
            author = (data.get("author") or "").strip()
            stars = int(data.get("stars") or 5)
            comment = (data.get("comment") or "").strip()
            date_str = (data.get("date") or datetime.now().strftime("%d/%m/%Y")).strip()
            if not author or not comment or stars < 1 or stars > 5:
                return self.send_json(400, {"error": "Dữ liệu đánh giá không hợp lệ"})

            with get_conn() as conn:
                exists = conn.execute("SELECT 1 FROM places WHERE PlaceID = ?", (pid,)).fetchone()
                if not exists:
                    return self.send_json(404, {"error": "Không tìm thấy địa điểm"})
                conn.execute(
                    "INSERT INTO reviews (PlaceID, ReviewerName, Stars, Comment, CreatedAt) VALUES (?, ?, ?, ?, ?)",
                    (pid, author, stars, comment, date_str),
                )
                stats = conn.execute(
                    "SELECT AVG(Stars) AS avg_star, COUNT(*) AS cnt FROM reviews WHERE PlaceID = ?",
                    (pid,),
                ).fetchone()
                new_avg = round(float(stats["avg_star"]), 1)
                new_cnt = int(stats["cnt"])
                conn.execute(
                    "UPDATE places SET RatingAvg = ?, ReviewCount = ? WHERE PlaceID = ?",
                    (new_avg, new_cnt, pid),
                )
                conn.commit()
                return self.send_json(
                    201,
                    {
                        "review": {"author": author, "stars": stars, "comment": comment, "date": date_str},
                        "rating": new_avg,
                        "reviewCount": new_cnt,
                    },
                )

        if path == "/api/favorites/toggle":
            pid = int(data.get("placeId") or 0)
            if pid <= 0:
                return self.send_json(400, {"error": "Thiếu placeId"})
            with get_conn() as conn:
                row = conn.execute("SELECT 1 FROM favorites WHERE PlaceID = ?", (pid,)).fetchone()
                if row:
                    conn.execute("DELETE FROM favorites WHERE PlaceID = ?", (pid,))
                    saved = False
                else:
                    conn.execute("INSERT OR IGNORE INTO favorites (PlaceID) VALUES (?)", (pid,))
                    saved = True
                conn.commit()
                favs = [int(r["PlaceID"]) for r in conn.execute("SELECT PlaceID FROM favorites").fetchall()]
                return self.send_json(200, {"saved": saved, "favorites": favs})

        if path == "/api/suggestions":
            sender = (data.get("sender") or "").strip()
            email = (data.get("email") or "").strip()
            place_name = (data.get("placeName") or "").strip()
            area = (data.get("area") or "").strip()
            note = (data.get("note") or "").strip()
            date_str = (data.get("date") or datetime.now().strftime("%d/%m/%Y")).strip()
            if not sender or not email or not place_name or not note:
                return self.send_json(400, {"error": "Vui lòng nhập đầy đủ thông tin đề xuất"})
            with get_conn() as conn:
                cur = conn.execute(
                    "INSERT INTO suggestions (SenderName, Email, PlaceName, AreaName, Note, CreatedAt) VALUES (?, ?, ?, ?, ?, ?)",
                    (sender, email, place_name, area, note, date_str),
                )
                conn.commit()
                return self.send_json(
                    201,
                    {
                        "id": cur.lastrowid,
                        "sender": sender,
                        "email": email,
                        "placeName": place_name,
                        "area": area,
                        "note": note,
                        "date": date_str,
                    },
                )

        return self.send_json(404, {"error": "API endpoint không tồn tại"})

    def do_PUT(self):
        path = urlparse(self.path).path
        m_place = re.match(r"^/api/places/(\d+)$", path)
        if not m_place:
            return self.send_json(404, {"error": "API endpoint không tồn tại"})

        pid = int(m_place.group(1))
        data = self.read_json_body()
        name = (data.get("name") or "").strip()
        cat = (data.get("category") or "Quán ăn").strip()
        area = (data.get("area") or "TP. Vĩnh Long").strip()
        address = (data.get("address") or "").strip()
        if not name or not address:
            return self.send_json(400, {"error": "Thiếu tên địa điểm hoặc địa chỉ"})

        price_min = int(data.get("priceMin") or 25000)
        price_max = int(data.get("priceMax") or 50000)
        open_hours = (data.get("openHours") or "07:00 - 21:00").strip()
        desc = (data.get("description") or "").strip()

        with get_conn() as conn:
            exists = conn.execute("SELECT 1 FROM places WHERE PlaceID = ?", (pid,)).fetchone()
            if not exists:
                return self.send_json(404, {"error": "Không tìm thấy địa điểm"})
            cat_id = get_or_create_category(conn, cat)
            area_id = get_or_create_area(conn, area)
            conn.execute(
                """
                UPDATE places
                SET PlaceName = ?, CategoryID = ?, AreaID = ?, Address = ?,
                    PriceMin = ?, PriceMax = ?, OpenHours = ?, Description = ?
                WHERE PlaceID = ?
                """,
                (name, cat_id, area_id, address, price_min, price_max, open_hours, desc, pid),
            )
            conn.commit()
            row = conn.execute(
                """
                SELECT p.*, c.CategoryName, a.AreaName
                FROM places p
                JOIN categories c ON p.CategoryID = c.CategoryID
                JOIN areas a ON p.AreaID = a.AreaID
                WHERE p.PlaceID = ?
                """,
                (pid,),
            ).fetchone()
            return self.send_json(200, serialize_place(conn, row))

    def do_DELETE(self):
        path = urlparse(self.path).path
        m_place = re.match(r"^/api/places/(\d+)$", path)
        if m_place:
            pid = int(m_place.group(1))
            with get_conn() as conn:
                cur = conn.execute("DELETE FROM places WHERE PlaceID = ?", (pid,))
                conn.commit()
                if cur.rowcount == 0:
                    return self.send_json(404, {"error": "Không tìm thấy địa điểm"})
                return self.send_json(200, {"deleted": True, "id": pid})

        if path == "/api/favorites":
            with get_conn() as conn:
                conn.execute("DELETE FROM favorites")
                conn.commit()
                return self.send_json(200, {"cleared": True, "favorites": []})

        return self.send_json(404, {"error": "API endpoint không tồn tại"})


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), FoodSpotHandler)
    print(f"FoodSpot Server + SQLite đang chạy tại: http://localhost:{PORT}")
    print(f"Cơ sở dữ liệu SQL: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐã dừng máy chủ FoodSpot.")
        server.server_close()
