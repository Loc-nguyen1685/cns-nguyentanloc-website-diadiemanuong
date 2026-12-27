// Tập dữ liệu 12 địa điểm ăn uống tiêu biểu tại Vĩnh Long & Trà Vinh
const DEFAULT_PLACES = [
    {
        id: 1,
        name: "Bún Nước Lèo Cây Sung",
        category: "Đặc sản",
        area: "TP. Trà Vinh",
        address: "Đường Nguyễn Đáng, Phường 6, TP. Trà Vinh",
        phone: "0294 385 1234",
        priceMin: 35000,
        priceMax: 55000,
        openHours: "06:30 - 20:30",
        rating: 4.9,
        reviewCount: 128,
        featured: true,
        image: "images/bun-nuoc-leo.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Bun+Nuoc+Leo+Cay+Sung+Tra+Vinh",
        description: "Hương vị bún nước lèo truyền thống nấu từ mắm bò hóc, ngải bún thơm nồng kết hợp cá lóc đồng, tôm tươi và heo quay giòn bì.",
        menu: [
            { dish: "Bún nước lèo đầy đủ (cá lóc, tôm, heo quay)", price: 45000, signature: true },
            { dish: "Bún nước lèo đặc biệt (thêm chả giò & đầu cá)", price: 55000, signature: true },
            { dish: "Bún nước lèo thường (cá lóc đồng)", price: 35000, signature: false },
            { dish: "Bánh cống ăn kèm (1 cái)", price: 15000, signature: false },
            { dish: "Trà đá / Nước sâm lạnh", price: 8000, signature: false }
        ]
    },
    {
        id: 2,
        name: "Bánh Xèo Miền Tây Cô Ba",
        category: "Quán ăn",
        area: "TP. Vĩnh Long",
        address: "Số 112 Phạm Thái Bường, Phường 4, TP. Vĩnh Long",
        phone: "0270 382 4567",
        priceMin: 30000,
        priceMax: 70000,
        openHours: "10:00 - 21:30",
        rating: 4.7,
        reviewCount: 94,
        featured: true,
        image: "images/banh-xeo.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Banh+Xeo+Pham+Thai+Buong+Vinh+Long",
        description: "Bánh xèo vỏ vàng giòn rụm pha nước cốt dừa béo nhẹ, nhân tôm thịt, củ hũ dừa ăn kèm rổ rau vườn miền Tây đa dạng.",
        menu: [
            { dish: "Bánh xèo tôm thịt củ hũ dừa", price: 45000, signature: true },
            { dish: "Bánh xèo hải sản đặc biệt", price: 65000, signature: true },
            { dish: "Bánh khọt nhân tôm (8 cái)", price: 35000, signature: false },
            { dish: "Rau sống & nước mắm thêm", price: 10000, signature: false }
        ]
    },
    {
        id: 3,
        name: "Cà Phê Vườn Sông Cổ Chiên",
        category: "Cà phê",
        area: "P. Long Châu",
        address: "Đường Bờ Kè Sông Cổ Chiên, P. Long Châu, TP. Vĩnh Long",
        phone: "0918 456 789",
        priceMin: 25000,
        priceMax: 50000,
        openHours: "06:30 - 22:00",
        rating: 4.8,
        reviewCount: 112,
        featured: true,
        image: "images/ca-phe-song.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Ca+Phe+Bo+Ke+Co+Chien+Vinh+Long",
        description: "Không gian sân vườn thoáng mát ven sông Cổ Chiên, thích hợp học nhóm, làm việc và ngắm hoàng hôn miền sông nước.",
        menu: [
            { dish: "Cà phê sữa đá truyền thống (phin)", price: 25000, signature: true },
            { dish: "Bạc xỉu kem muối", price: 35000, signature: true },
            { dish: "Trà đào cam sả", price: 38000, signature: false },
            { dish: "Sinh tố dừa sáp dầm", price: 45000, signature: false }
        ]
    },
    {
        id: 4,
        name: "Bún Cá Châu Đốc Cô Tư",
        category: "Đặc sản",
        area: "P.1, Vĩnh Long",
        address: "Số 28 Trưng Nữ Vương, Phường 1, TP. Vĩnh Long",
        phone: "0939 221 334",
        priceMin: 30000,
        priceMax: 45000,
        openHours: "06:00 - 13:30",
        rating: 4.7,
        reviewCount: 76,
        featured: false,
        image: "images/bun-nuoc-leo.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Trung+Nu+Vuong+Phuong+1+Vinh+Long",
        description: "Nước dùng nấu nghệ tươi vàng ươm, cá lóc xào săn không tanh ăn kèm bông điên điển và rau muống bào.",
        menu: [
            { dish: "Bún cá lóc tô thường", price: 30000, signature: true },
            { dish: "Bún cá đầu cá đặc biệt", price: 45000, signature: true },
            { dish: "Chả cá thác lác thêm", price: 15000, signature: false }
        ]
    },
    {
        id: 5,
        name: "Cơm Tấm Sườn Bì Chả 68",
        category: "Quán ăn",
        area: "P.4, Vĩnh Long",
        address: "Số 68 Phó Cơ Điều, Phường 4, TP. Vĩnh Long",
        phone: "0907 889 112",
        priceMin: 28000,
        priceMax: 45000,
        openHours: "06:30 - 20:30",
        rating: 4.6,
        reviewCount: 83,
        featured: false,
        image: "images/com-tam.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Pho+Co+Dieu+Phuong+4+Vinh+Long",
        description: "Sườn nướng than hoa ướp mật ong mềm thơm, hạt cơm tấm tơi dẻo ăn cùng bì thính, chả trứng hấp và đồ chua.",
        menu: [
            { dish: "Cơm tấm sườn nướng", price: 28000, signature: false },
            { dish: "Cơm tấm sườn bì chả đầy đủ", price: 40000, signature: true },
            { dish: "Cơm tấm sườn ốp la + lạp xưởng", price: 45000, signature: true },
            { dish: "Canh khổ qua dồn thịt", price: 12000, signature: false }
        ]
    },
    {
        id: 6,
        name: "Bánh Canh Bến Có",
        category: "Đặc sản",
        area: "Châu Thành",
        address: "Quốc lộ 53, Ấp Bến Có, Xã Nguyệt Hóa, Châu Thành, Trà Vinh",
        phone: "0294 374 5688",
        priceMin: 35000,
        priceMax: 50000,
        openHours: "06:00 - 20:00",
        rating: 4.8,
        reviewCount: 105,
        featured: false,
        image: "images/hu-tieu.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Banh+Canh+Ben+Co+Tra+Vinh",
        description: "Món đặc sản nức tiếng Trà Vinh với sợi bánh canh bột gạo thủ công dai mềm, nước hầm xương ngọt thanh và thịt giò heo.",
        menu: [
            { dish: "Bánh canh thịt nạc lòng", price: 35000, signature: false },
            { dish: "Bánh canh giò heo đặc biệt", price: 45000, signature: true },
            { dish: "Bánh canh tô lớn thập cẩm", price: 50000, signature: true }
        ]
    },
    {
        id: 7,
        name: "Hủ Tiếu Mỹ Tho Sáu Đực",
        category: "Quán ăn",
        area: "P.4, Vĩnh Long",
        address: "Đường 14 Tháng 9, Phường 4, TP. Vĩnh Long",
        phone: "0912 340 556",
        priceMin: 28000,
        priceMax: 50000,
        openHours: "06:00 - 21:00",
        rating: 4.6,
        reviewCount: 64,
        featured: false,
        image: "images/hu-tieu.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Hu+Tieu+Phuong+4+Vinh+Long",
        description: "Sợi hủ tiếu dai đặc trưng, nước lèo hầm xương ống trong veo cùng thịt xá xíu, tôm sú, trứng cút và tóp mỡ hành phi.",
        menu: [
            { dish: "Hủ tiếu nước / khô truyền thống", price: 32000, signature: true },
            { dish: "Hủ tiếu thập cẩm đặc biệt", price: 48000, signature: true },
            { dish: "Hoành thánh xá xíu", price: 35000, signature: false }
        ]
    },
    {
        id: 8,
        name: "Bánh Tráng Trộn Chú Tư",
        category: "Ăn vặt",
        area: "Gần ĐH Trà Vinh",
        address: "Số 126 Nguyễn Thiện Thành, Phường 5, TP. Trà Vinh",
        phone: "0988 654 321",
        priceMin: 15000,
        priceMax: 30000,
        openHours: "14:00 - 21:30",
        rating: 4.5,
        reviewCount: 89,
        featured: false,
        image: "images/banh-trang-tron.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Dai+Hoc+Tra+Vinh+Nguyen+Thien+Thanh",
        description: "Địa điểm ăn vặt quen thuộc của sinh viên ĐH Trà Vinh với bánh tráng dẻo trộn sốt tắc sa tế, khô bò, trứng cút và xoài bào.",
        menu: [
            { dish: "Bánh tráng trộn thập cẩm", price: 20000, signature: true },
            { dish: "Bánh tráng cuộn bơ trứng cút", price: 25000, signature: true },
            { dish: "Trà tắc khổng lồ", price: 15000, signature: false }
        ]
    },
    {
        id: 9,
        name: "Chè Thái & Rau Câu Cô Út",
        category: "Ăn vặt",
        area: "P.2, Vĩnh Long",
        address: "Số 54 Lê Thái Tổ, Phường 2, TP. Vĩnh Long",
        phone: "0945 112 908",
        priceMin: 18000,
        priceMax: 35000,
        openHours: "13:00 - 22:00",
        rating: 4.7,
        reviewCount: 72,
        featured: false,
        image: "images/banh-trang-tron.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Le+Thai+To+Phuong+2+Vinh+Long",
        description: "Chè Thái sầu riêng thơm béo ít ngọt, nhiều loại thạch nhà làm, rau câu dừa và trái cây tươi mát lạnh.",
        menu: [
            { dish: "Chè Thái sầu riêng đặc biệt", price: 28000, signature: true },
            { dish: "Chè khúc bạch hạnh nhân", price: 25000, signature: false },
            { dish: "Rau câu phô mai cà phê", price: 18000, signature: false }
        ]
    },
    {
        id: 10,
        name: "Xiên Que Nướng Ngã Ba",
        category: "Ăn vặt",
        area: "TP. Trà Vinh",
        address: "Số 85 Phạm Ngũ Lão, Phường 1, TP. Trà Vinh",
        phone: "0977 321 654",
        priceMin: 20000,
        priceMax: 50000,
        openHours: "16:00 - 22:30",
        rating: 4.4,
        reviewCount: 51,
        featured: false,
        image: "images/com-tam.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Pham+Ngu+Lao+Phuong+1+Tra+Vinh",
        description: "Đa dạng các món xiên nướng sa tế, cá viên chiên nước mắm, xúc xích phô mai giá sinh viên.",
        menu: [
            { dish: "Combo xiên nướng 5 cây", price: 35000, signature: true },
            { dish: "Cá viên chiên mắm tỏi", price: 25000, signature: false },
            { dish: "Bắp xào tôm khô bơ", price: 20000, signature: false }
        ]
    },
    {
        id: 11,
        name: "Trà Sữa Mộc Trà Vĩnh Long",
        category: "Cà phê",
        area: "P.1, Vĩnh Long",
        address: "Số 42 Hoàng Thái Hiếu, Phường 1, TP. Vĩnh Long",
        phone: "0909 554 778",
        priceMin: 22000,
        priceMax: 42000,
        openHours: "08:00 - 22:00",
        rating: 4.6,
        reviewCount: 68,
        featured: false,
        image: "images/ca-phe-song.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Hoang+Thai+Hieu+Phuong+1+Vinh+Long",
        description: "Trà sữa pha từ trà ô long rang đậm vị, trân châu đường đen nấu mới mỗi ngày cùng không gian học bài có wifi mạnh.",
        menu: [
            { dish: "Trà sữa ô long trân châu đen", price: 28000, signature: true },
            { dish: "Trà olong kem cheese", price: 35000, signature: true },
            { dish: "Sữa tươi trân châu đường đen", price: 32000, signature: false }
        ]
    },
    {
        id: 12,
        name: "Highlands Coffee Vincom",
        category: "Cà phê",
        area: "P.4, Vĩnh Long",
        address: "Tầng trệt Vincom Plaza, 55 Phạm Thái Bường, P.4, TP. Vĩnh Long",
        phone: "0270 730 0123",
        priceMin: 35000,
        priceMax: 65000,
        openHours: "07:00 - 22:30",
        rating: 4.5,
        reviewCount: 140,
        featured: false,
        image: "images/ca-phe-song.jpg",
        mapLink: "https://www.google.com/maps/search/?api=1&query=Vincom+Plaza+Vinh+Long",
        description: "Không gian máy lạnh hiện đại ngay trung tâm thương mại, thích hợp gặp gỡ bạn bè, trao đổi công việc và học tập.",
        menu: [
            { dish: "Phin Sữa Đá", price: 35000, signature: true },
            { dish: "Trà Sen Vàng (Củ Năng)", price: 45000, signature: true },
            { dish: "Freeze Trà Xanh", price: 55000, signature: false }
        ]
    }
];

const DEFAULT_REVIEWS = {
    1: [
        { author: "Minh Quân", stars: 5, comment: "Nước lèo đậm đà, cá lóc tươi, giá hợp lý cho sinh viên.", date: "12/06/2026" },
        { author: "Ngọc Hân", stars: 4, comment: "Quán sạch sẽ, phục vụ nhanh, buổi sáng hơi đông khách.", date: "10/06/2026" }
    ],
    2: [
        { author: "Hoàng Nam", stars: 5, comment: "Bánh xèo giòn lâu, rau tươi nhiều loại, nước mắm pha vừa miệng.", date: "14/06/2026" }
    ],
    3: [
        { author: "Thanh Trúc", stars: 5, comment: "View sông cực mát, cà phê sữa đá ngon, ngồi học nhóm rất thoải mái.", date: "15/06/2026" }
    ]
};
