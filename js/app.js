// Khóa dự phòng LocalStorage (chỉ dùng khi mở file HTML trực tiếp không qua server SQL)
const STORAGE_KEYS = {
    PLACES: "foodspot_places_v1",
    FAVORITES: "foodspot_favorites_v1",
    REVIEWS: "foodspot_reviews_v1",
    SUGGESTIONS: "foodspot_suggestions_v1"
};

let SQL_ONLINE = false;
let CACHED_PLACES = [];
let CACHED_FAVORITES = [];

// Chuẩn hóa chuỗi tiếng Việt không dấu để tìm kiếm chính xác
function normalizeText(str) {
    return (str || "")
        .toString()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .trim();
}

function formatVND(num) {
    return Number(num || 0).toLocaleString("vi-VN") + "đ";
}

// Helper gọi REST API kết nối SQL backend
async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options
    });
    if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try {
            const err = await res.json();
            if (err && err.error) msg = err.error;
        } catch (_) {}
        throw new Error(msg);
    }
    return res.json();
}

async function detectSqlBackend() {
    if (window.location.protocol === "file:") {
        SQL_ONLINE = false;
        return false;
    }
    try {
        const health = await apiRequest("/api/health");
        SQL_ONLINE = Boolean(health && health.ok);
        return health;
    } catch (_) {
        SQL_ONLINE = false;
        return false;
    }
}

// ============================================================
// LỚP TRUY XUẤT DỮ LIỆU (ƯU TIÊN SQL API, DỰ PHÒNG LOCALSTORAGE)
// ============================================================

async function loadPlaces() {
    if (SQL_ONLINE) {
        CACHED_PLACES = await apiRequest("/api/places");
        return CACHED_PLACES;
    }
    const saved = localStorage.getItem(STORAGE_KEYS.PLACES);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
                CACHED_PLACES = parsed;
                return CACHED_PLACES;
            }
        } catch (_) {}
    }
    localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(DEFAULT_PLACES));
    CACHED_PLACES = [...DEFAULT_PLACES];
    return CACHED_PLACES;
}

async function loadPlaceDetail(placeId) {
    if (SQL_ONLINE) {
        return apiRequest(`/api/places/${Number(placeId)}`);
    }
    const places = await loadPlaces();
    const place = places.find(p => p.id === Number(placeId)) || places[0];
    if (!place) return null;
    return { ...place, reviews: getLocalReviews(place.id) };
}

async function createPlace(payload) {
    if (SQL_ONLINE) {
        const created = await apiRequest("/api/places", {
            method: "POST",
            body: JSON.stringify(payload)
        });
        await loadPlaces();
        return created;
    }
    const places = await loadPlaces();
    const defaultImgMap = {
        "Đặc sản": "images/bun-nuoc-leo.jpg",
        "Quán ăn": "images/banh-xeo.jpg",
        "Ăn vặt": "images/banh-trang-tron.jpg",
        "Cà phê": "images/ca-phe-song.jpg"
    };
    const nextId = places.length > 0 ? Math.max(...places.map(x => x.id)) + 1 : 1;
    const newPlace = {
        id: nextId,
        ...payload,
        phone: "Đang cập nhật",
        rating: 4.5,
        reviewCount: 0,
        featured: true,
        image: defaultImgMap[payload.category] || "images/com-tam.jpg",
        mapLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(payload.name + " " + payload.area)}`,
        menu: []
    };
    places.unshift(newPlace);
    localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(places));
    CACHED_PLACES = places;
    return newPlace;
}

async function updatePlace(id, payload) {
    if (SQL_ONLINE) {
        const updated = await apiRequest(`/api/places/${Number(id)}`, {
            method: "PUT",
            body: JSON.stringify(payload)
        });
        await loadPlaces();
        return updated;
    }
    const places = await loadPlaces();
    const idx = places.findIndex(x => x.id === Number(id));
    if (idx >= 0) {
        places[idx] = { ...places[idx], ...payload };
        localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(places));
        CACHED_PLACES = places;
        return places[idx];
    }
    return null;
}

async function deletePlace(id) {
    if (SQL_ONLINE) {
        await apiRequest(`/api/places/${Number(id)}`, { method: "DELETE" });
        await loadPlaces();
        return true;
    }
    const places = (await loadPlaces()).filter(x => x.id !== Number(id));
    localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(places));
    CACHED_PLACES = places;
    return true;
}

// Quản lý Favorites
async function loadFavorites() {
    if (SQL_ONLINE) {
        CACHED_FAVORITES = await apiRequest("/api/favorites");
        return CACHED_FAVORITES;
    }
    try {
        CACHED_FAVORITES = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || "[]");
    } catch (_) {
        CACHED_FAVORITES = [];
    }
    return CACHED_FAVORITES;
}

function isFavorite(placeId) {
    return CACHED_FAVORITES.includes(Number(placeId));
}

async function toggleFavorite(placeId) {
    const id = Number(placeId);
    if (SQL_ONLINE) {
        const res = await apiRequest("/api/favorites/toggle", {
            method: "POST",
            body: JSON.stringify({ placeId: id })
        });
        CACHED_FAVORITES = res.favorites || [];
        updateFavoriteBadge();
        return Boolean(res.saved);
    }
    const favs = [...CACHED_FAVORITES];
    const idx = favs.indexOf(id);
    if (idx >= 0) favs.splice(idx, 1);
    else favs.push(id);
    CACHED_FAVORITES = favs;
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
    updateFavoriteBadge();
    return idx < 0;
}

async function clearAllFavorites() {
    if (SQL_ONLINE) {
        await apiRequest("/api/favorites", { method: "DELETE" });
        CACHED_FAVORITES = [];
        updateFavoriteBadge();
        return;
    }
    CACHED_FAVORITES = [];
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify([]));
    updateFavoriteBadge();
}

function updateFavoriteBadge() {
    const badge = document.getElementById("nav-fav-count");
    if (badge) {
        badge.textContent = CACHED_FAVORITES.length;
    }
}

// Quản lý Reviews
function getAllLocalReviews() {
    const saved = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (_) {}
    }
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(DEFAULT_REVIEWS));
    return { ...DEFAULT_REVIEWS };
}

function getLocalReviews(placeId) {
    const all = getAllLocalReviews();
    return all[String(placeId)] || [];
}

async function addPlaceReview(placeId, review) {
    if (SQL_ONLINE) {
        return apiRequest(`/api/places/${Number(placeId)}/reviews`, {
            method: "POST",
            body: JSON.stringify(review)
        });
    }
    const all = getAllLocalReviews();
    const key = String(placeId);
    if (!all[key]) all[key] = [];
    all[key].unshift(review);
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(all));

    const places = await loadPlaces();
    const target = places.find(p => p.id === Number(placeId));
    if (target) {
        const list = all[key];
        const sum = list.reduce((acc, r) => acc + Number(r.stars), 0);
        target.rating = Number((sum / list.length).toFixed(1));
        target.reviewCount = list.length;
        localStorage.setItem(STORAGE_KEYS.PLACES, JSON.stringify(places));
    }
    return { review, rating: target ? target.rating : 5, reviewCount: target ? target.reviewCount : 1 };
}

// Quản lý Đề xuất / Liên hệ
async function loadSuggestions() {
    if (SQL_ONLINE) {
        return apiRequest("/api/suggestions");
    }
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.SUGGESTIONS) || "[]");
    } catch (_) {
        return [];
    }
}

async function saveSuggestion(item) {
    if (SQL_ONLINE) {
        return apiRequest("/api/suggestions", {
            method: "POST",
            body: JSON.stringify(item)
        });
    }
    const list = await loadSuggestions();
    list.unshift(item);
    localStorage.setItem(STORAGE_KEYS.SUGGESTIONS, JSON.stringify(list));
    return item;
}

// ============================================================
// HIỂN THỊ GIAO DIỆN & SỰ KIỆN
// ============================================================

function renderPlaceCard(place) {
    const saved = isFavorite(place.id);
    const favLabel = saved ? "♥ Đã lưu" : "♡ Lưu";
    const favClass = saved ? "btn btn-fav btn-sm saved" : "btn btn-fav btn-sm";
    return `
        <article class="place-card">
            <div class="card-media">
                <img src="${place.image}" alt="${place.name}" loading="lazy">
                <span class="card-category">${place.category}</span>
                <span class="card-rating"><span class="star">★</span> ${Number(place.rating).toFixed(1)}</span>
            </div>
            <div class="card-body">
                <h3 class="card-title">${place.name}</h3>
                <div class="card-meta">${place.area} • ${place.openHours}</div>
                <div class="card-price">Giá: ${formatVND(place.priceMin)} - ${formatVND(place.priceMax)}</div>
                <p class="card-desc">${place.description}</p>
                <div class="card-actions">
                    <a href="detail.html?id=${place.id}" class="btn btn-primary btn-sm">Xem chi tiết</a>
                    <button type="button" class="${favClass}" data-fav-id="${place.id}">${favLabel}</button>
                </div>
            </div>
        </article>
    `;
}

function bindFavoriteButtons(container, onAfterToggle) {
    container.querySelectorAll("[data-fav-id]").forEach(btn => {
        btn.addEventListener("click", async () => {
            const id = Number(btn.getAttribute("data-fav-id"));
            const nowSaved = await toggleFavorite(id);
            btn.textContent = nowSaved ? "♥ Đã lưu" : "♡ Lưu";
            btn.classList.toggle("saved", nowSaved);
            if (typeof onAfterToggle === "function") onAfterToggle(id, nowSaved);
        });
    });
}

async function initCommon() {
    const health = await detectSqlBackend();
    await loadFavorites();
    updateFavoriteBadge();

    const toggleBtn = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    if (toggleBtn && navLinks) {
        toggleBtn.addEventListener("click", () => {
            navLinks.classList.toggle("open");
        });
    }
    return health;
}

// Trang chủ (index.html)
async function initHomePage() {
    const places = await loadPlaces();
    const areaSelect = document.getElementById("hero-area");
    if (areaSelect) {
        const areas = [...new Set(places.map(p => p.area))];
        areas.forEach(a => {
            const opt = document.createElement("option");
            opt.value = a;
            opt.textContent = a;
            areaSelect.appendChild(opt);
        });
    }

    const searchForm = document.getElementById("hero-search-form");
    if (searchForm) {
        searchForm.addEventListener("submit", e => {
            e.preventDefault();
            const kw = document.getElementById("hero-keyword").value.trim();
            const area = areaSelect ? areaSelect.value : "all";
            const params = new URLSearchParams();
            if (kw) params.set("q", kw);
            if (area && area !== "all") params.set("area", area);
            window.location.href = "places.html" + (params.toString() ? "?" + params.toString() : "");
        });
    }

    let currentCat = "all";
    const grid = document.getElementById("home-places-grid");
    const pillsWrap = document.getElementById("home-category-pills");

    function renderHomeGrid() {
        const list = currentCat === "all"
            ? places.slice(0, 6)
            : places.filter(p => p.category === currentCat);
        grid.innerHTML = list.map(renderPlaceCard).join("");
        bindFavoriteButtons(grid);
    }

    if (pillsWrap && grid) {
        const counts = {
            all: places.length,
            "Đặc sản": places.filter(p => p.category === "Đặc sản").length,
            "Quán ăn": places.filter(p => p.category === "Quán ăn").length,
            "Ăn vặt": places.filter(p => p.category === "Ăn vặt").length,
            "Cà phê": places.filter(p => p.category === "Cà phê").length
        };
        pillsWrap.querySelectorAll(".pill").forEach(pill => {
            const cat = pill.getAttribute("data-cat");
            const countSpan = pill.querySelector(".cat-count");
            if (countSpan && counts[cat] !== undefined) {
                countSpan.textContent = `(${counts[cat]})`;
            }
            pill.addEventListener("click", () => {
                pillsWrap.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
                pill.classList.add("active");
                currentCat = cat;
                renderHomeGrid();
            });
        });
        renderHomeGrid();
    }
}

// Trang Khám phá & Lọc (places.html)
async function initPlacesPage() {
    const places = await loadPlaces();
    const grid = document.getElementById("places-results-grid");
    const countEl = document.getElementById("results-count");
    const kwInput = document.getElementById("filter-keyword");
    const areaSelect = document.getElementById("filter-area");
    const priceSelect = document.getElementById("filter-price");
    const ratingSelect = document.getElementById("filter-rating");
    const sortSelect = document.getElementById("sort-by");
    const catCheckboxes = document.querySelectorAll('input[name="filter-cat"]');
    const resetBtn = document.getElementById("filter-reset");

    if (!grid) return;

    const areas = [...new Set(places.map(p => p.area))];
    areas.forEach(a => {
        const opt = document.createElement("option");
        opt.value = a;
        opt.textContent = a;
        areaSelect.appendChild(opt);
    });

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("q")) kwInput.value = urlParams.get("q");
    if (urlParams.get("area")) areaSelect.value = urlParams.get("area");
    if (urlParams.get("cat")) {
        const c = urlParams.get("cat");
        catCheckboxes.forEach(cb => {
            cb.checked = (cb.value === c);
        });
    }

    function applyFilters() {
        const kw = normalizeText(kwInput.value);
        const selectedCats = [...catCheckboxes].filter(c => c.checked).map(c => c.value);
        const area = areaSelect.value;
        const maxPrice = Number(priceSelect.value || 0);
        const minRating = Number(ratingSelect.value || 0);
        const sortBy = sortSelect.value;

        let filtered = places.filter(p => {
            const dishStr = (p.menu || []).map(m => m.dish).join(" ");
            const searchable = normalizeText(`${p.name} ${p.address} ${p.area} ${p.category} ${p.description} ${dishStr}`);
            const matchKw = !kw || searchable.includes(kw);
            const matchCat = selectedCats.length === 0 || selectedCats.includes(p.category);
            const matchArea = area === "all" || p.area === area;
            const matchPrice = !maxPrice || p.priceMin <= maxPrice;
            const matchRating = !minRating || p.rating >= minRating;
            return matchKw && matchCat && matchArea && matchPrice && matchRating;
        });

        if (sortBy === "rating-desc") {
            filtered.sort((a, b) => b.rating - a.rating);
        } else if (sortBy === "price-asc") {
            filtered.sort((a, b) => a.priceMin - b.priceMin);
        } else if (sortBy === "price-desc") {
            filtered.sort((a, b) => b.priceMax - a.priceMax);
        }

        countEl.textContent = `Hiển thị ${filtered.length} địa điểm phù hợp`;
        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <h3>Không tìm thấy địa điểm phù hợp</h3>
                    <p>Hãy thử từ khóa khác hoặc nhấn Đặt lại bộ lọc để xem toàn bộ danh sách.</p>
                </div>
            `;
        } else {
            grid.innerHTML = filtered.map(renderPlaceCard).join("");
            bindFavoriteButtons(grid);
        }
    }

    kwInput.addEventListener("input", applyFilters);
    areaSelect.addEventListener("change", applyFilters);
    priceSelect.addEventListener("change", applyFilters);
    ratingSelect.addEventListener("change", applyFilters);
    sortSelect.addEventListener("change", applyFilters);
    catCheckboxes.forEach(cb => cb.addEventListener("change", applyFilters));

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            kwInput.value = "";
            catCheckboxes.forEach(cb => cb.checked = false);
            areaSelect.value = "all";
            priceSelect.value = "0";
            ratingSelect.value = "0";
            sortSelect.value = "rating-desc";
            applyFilters();
        });
    }

    applyFilters();
}

// Trang Chi tiết (detail.html)
async function initDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id") || 1);
    const place = await loadPlaceDetail(id);
    const root = document.getElementById("detail-root");
    if (!root || !place) return;

    document.title = `${place.name} - FoodSpot`;

    function renderDetail() {
        const reviews = place.reviews || [];
        const saved = isFavorite(place.id);
        const menuRows = (place.menu && place.menu.length > 0)
            ? place.menu.map((m, idx) => `
                <tr>
                    <td>${idx + 1}. ${m.dish} ${m.signature ? '<span class="sig-badge">Nổi bật</span>' : ''}</td>
                    <td>${formatVND(m.price)}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="2">Đang cập nhật thực đơn chi tiết (${formatVND(place.priceMin)} - ${formatVND(place.priceMax)})</td></tr>`;

        const reviewHtml = reviews.length > 0
            ? reviews.map(r => `
                <div class="review-item">
                    <div class="review-head">
                        <span>${r.author}</span>
                        <span class="review-stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span>
                    </div>
                    <p>${r.comment}</p>
                    <div class="review-date">${r.date}</div>
                </div>
            `).join("")
            : `<p style="color:var(--text-muted);font-size:0.9rem;">Chưa có nhận xét nào. Hãy là người đầu tiên đánh giá địa điểm này!</p>`;

        root.innerHTML = `
            <div>
                <div class="panel">
                    <img src="${place.image}" alt="${place.name}" class="detail-hero-img">
                    <div class="detail-title-row">
                        <h1>${place.name}</h1>
                        <span class="tag-badge">${place.category}</span>
                    </div>
                    <div style="font-weight:600;color:var(--star-color);margin-bottom:8px;">
                        ★ ${Number(place.rating).toFixed(1)} / 5.0 <span style="color:var(--text-muted);font-weight:400;">(${reviews.length || place.reviewCount} đánh giá)</span>
                    </div>
                    <p style="color:var(--text-muted);">${place.description}</p>
                    <ul class="detail-info-list">
                        <li><strong>Địa chỉ:</strong> ${place.address} (${place.area})</li>
                        <li><strong>Giờ mở cửa:</strong> ${place.openHours}</li>
                        <li><strong>Số điện thoại:</strong> ${place.phone || "Đang cập nhật"}</li>
                        <li><strong>Khoảng giá tham khảo:</strong> <span style="color:var(--secondary);font-weight:600;">${formatVND(place.priceMin)} - ${formatVND(place.priceMax)}</span></li>
                    </ul>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <a href="${place.mapLink}" target="_blank" rel="noopener" class="btn btn-primary">Mở chỉ đường Google Maps</a>
                        <button type="button" id="detail-fav-btn" class="btn btn-fav ${saved ? 'saved' : ''}">
                            ${saved ? '♥ Đã lưu yêu thích' : '♡ Lưu yêu thích'}
                        </button>
                    </div>
                </div>

                <div class="panel">
                    <h2>Thực đơn nổi bật</h2>
                    <table class="menu-table">
                        <thead>
                            <tr>
                                <th>Tên món ăn / thức uống</th>
                                <th>Đơn giá</th>
                            </tr>
                        </thead>
                        <tbody>${menuRows}</tbody>
                    </table>
                </div>
            </div>

            <div>
                <div class="panel">
                    <h2>Vị trí & Chỉ đường</h2>
                    <div class="map-preview-box">
                        <strong>${place.name}</strong>
                        <p>${place.address}</p>
                        <a href="${place.mapLink}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Xem trên Google Maps ↗</a>
                    </div>
                </div>

                <div class="panel">
                    <h2>Đánh giá từ người dùng</h2>
                    <div id="reviews-list">${reviewHtml}</div>
                    <form id="review-form" style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border-color);">
                        <h3 style="font-size:1rem;margin-bottom:12px;">Viết đánh giá của bạn</h3>
                        <div class="alert alert-success" id="review-alert">Đã gửi đánh giá thành công!</div>
                        <div class="form-row-2">
                            <div class="form-field">
                                <label for="rev-author">Họ tên</label>
                                <input type="text" id="rev-author" required placeholder="Nhập tên của bạn">
                            </div>
                            <div class="form-field">
                                <label for="rev-stars">Số sao</label>
                                <select id="rev-stars">
                                    <option value="5">5 sao - Rất ngon</option>
                                    <option value="4">4 sao - Hài lòng</option>
                                    <option value="3">3 sao - Bình thường</option>
                                    <option value="2">2 sao - Chưa ưng ý</option>
                                    <option value="1">1 sao - Kém</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-field">
                            <label for="rev-comment">Nhận xét</label>
                            <textarea id="rev-comment" rows="3" required placeholder="Chia sẻ cảm nhận về món ăn, giá cả và phục vụ..."></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Gửi đánh giá</button>
                    </form>
                </div>
            </div>
        `;

        document.getElementById("detail-fav-btn").addEventListener("click", async () => {
            const nowSaved = await toggleFavorite(place.id);
            const btn = document.getElementById("detail-fav-btn");
            btn.classList.toggle("saved", nowSaved);
            btn.textContent = nowSaved ? "♥ Đã lưu yêu thích" : "♡ Lưu yêu thích";
        });

        document.getElementById("review-form").addEventListener("submit", async e => {
            e.preventDefault();
            const author = document.getElementById("rev-author").value.trim();
            const stars = Number(document.getElementById("rev-stars").value);
            const comment = document.getElementById("rev-comment").value.trim();
            if (!author || !comment) return;
            const today = new Date().toLocaleDateString("vi-VN");
            const res = await addPlaceReview(place.id, { author, stars, comment, date: today });
            if (SQL_ONLINE) {
                const fresh = await loadPlaceDetail(place.id);
                if (fresh) Object.assign(place, fresh);
            } else {
                place.rating = res.rating;
                place.reviewCount = res.reviewCount;
                place.reviews = getLocalReviews(place.id);
            }
            renderDetail();
            const alertBox = document.getElementById("review-alert");
            if (alertBox) alertBox.classList.add("show");
        });
    }

    renderDetail();
}

// Trang Yêu thích (favorites.html)
async function initFavoritesPage() {
    const grid = document.getElementById("favorites-grid");
    const clearBtn = document.getElementById("clear-favorites-btn");
    const countLabel = document.getElementById("favorites-count-label");
    if (!grid) return;

    const allPlaces = await loadPlaces();

    async function renderFavs() {
        const favIds = await loadFavorites();
        const places = allPlaces.filter(p => favIds.includes(p.id));
        countLabel.textContent = `Bạn đã lưu ${places.length} địa điểm yêu thích` + (SQL_ONLINE ? " (Đồng bộ CSDL SQL)" : "");
        if (places.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <h3>Danh sách yêu thích đang trống</h3>
                    <p style="margin-bottom:16px;">Hãy khám phá thêm các quán ăn ngon và nhấn "Lưu" để xem lại nhanh tại đây.</p>
                    <a href="places.html" class="btn btn-primary">Khám phá địa điểm ngay</a>
                </div>
            `;
        } else {
            grid.innerHTML = places.map(renderPlaceCard).join("");
            bindFavoriteButtons(grid, () => renderFavs());
        }
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", async () => {
            await clearAllFavorites();
            await renderFavs();
        });
    }

    await renderFavs();
}

// Trang Liên hệ & Đề xuất (contact.html)
async function initContactPage() {
    const form = document.getElementById("suggest-form");
    const listWrap = document.getElementById("suggestions-list");
    const alertBox = document.getElementById("suggest-alert");
    if (!form) return;

    async function renderSuggestions() {
        if (!listWrap) return;
        const list = await loadSuggestions();
        if (list.length === 0) {
            listWrap.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;">Chưa có đề xuất nào được gửi.</p>`;
            return;
        }
        listWrap.innerHTML = list.map(s => `
            <div class="review-item">
                <div class="review-head">
                    <span>${s.placeName}</span>
                    <span style="font-size:0.8rem;color:var(--secondary);">${s.area}</span>
                </div>
                <p style="font-size:0.88rem;">${s.note}</p>
                <div class="review-date">Người gửi: ${s.sender} (${s.email}) • ${s.date}</div>
            </div>
        `).join("");
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        const item = {
            sender: document.getElementById("sug-sender").value.trim(),
            email: document.getElementById("sug-email").value.trim(),
            placeName: document.getElementById("sug-place").value.trim(),
            area: document.getElementById("sug-area").value.trim(),
            note: document.getElementById("sug-note").value.trim(),
            date: new Date().toLocaleDateString("vi-VN")
        };
        await saveSuggestion(item);
        form.reset();
        if (alertBox) alertBox.classList.add("show");
        await renderSuggestions();
    });

    await renderSuggestions();
}

// Trang Quản trị (admin.html)
async function initAdminPage(health) {
    const form = document.getElementById("admin-place-form");
    const tbody = document.getElementById("admin-places-tbody");
    const countEl = document.getElementById("admin-count");
    const alertBox = document.getElementById("admin-alert");
    const cancelBtn = document.getElementById("admin-cancel-btn");
    const formTitle = document.getElementById("admin-form-title");
    const sqlBadge = document.getElementById("sql-status-badge");
    if (!form || !tbody) return;

    if (sqlBadge) {
        if (SQL_ONLINE && health) {
            sqlBadge.textContent = `● Kết nối CSDL ${health.engine} (${health.db})`;
        } else {
            sqlBadge.textContent = "○ Chế độ offline (LocalStorage)";
            sqlBadge.style.background = "#fef3c7";
            sqlBadge.style.color = "#92400e";
            sqlBadge.style.borderColor = "#fde68a";
        }
    }

    async function renderTable() {
        const places = await loadPlaces();
        countEl.textContent = `(${places.length} mục)`;
        tbody.innerHTML = places.map(p => `
            <tr>
                <td><strong>${p.name}</strong><br><span style="font-size:0.78rem;color:var(--text-muted);">${p.area}</span></td>
                <td>${p.category}</td>
                <td>${formatVND(p.priceMin)} - ${formatVND(p.priceMax)}</td>
                <td>
                    <button type="button" class="btn btn-secondary btn-sm" data-edit-id="${p.id}">Sửa</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-id="${p.id}">Xóa</button>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll("[data-edit-id]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = Number(btn.getAttribute("data-edit-id"));
                const p = CACHED_PLACES.find(x => x.id === id);
                if (!p) return;
                document.getElementById("adm-id").value = p.id;
                document.getElementById("adm-name").value = p.name;
                document.getElementById("adm-cat").value = p.category;
                document.getElementById("adm-area").value = p.area;
                document.getElementById("adm-address").value = p.address;
                document.getElementById("adm-min").value = p.priceMin;
                document.getElementById("adm-max").value = p.priceMax;
                document.getElementById("adm-hours").value = p.openHours;
                document.getElementById("adm-desc").value = p.description;
                formTitle.textContent = "Cập nhật thông tin địa điểm";
                cancelBtn.style.display = "inline-flex";
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        tbody.querySelectorAll("[data-del-id]").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = Number(btn.getAttribute("data-del-id"));
                await deletePlace(id);
                await renderTable();
                showAdminAlert("Đã xóa địa điểm khỏi cơ sở dữ liệu SQL.");
            });
        });
    }

    function showAdminAlert(msg) {
        if (!alertBox) return;
        alertBox.textContent = msg;
        alertBox.classList.add("show");
    }

    function resetForm() {
        form.reset();
        document.getElementById("adm-id").value = "";
        formTitle.textContent = "Thêm địa điểm ăn uống mới";
        cancelBtn.style.display = "none";
    }

    if (cancelBtn) {
        cancelBtn.addEventListener("click", resetForm);
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        const editId = document.getElementById("adm-id").value;
        const payload = {
            name: document.getElementById("adm-name").value.trim(),
            category: document.getElementById("adm-cat").value,
            area: document.getElementById("adm-area").value.trim(),
            address: document.getElementById("adm-address").value.trim(),
            priceMin: Number(document.getElementById("adm-min").value || 25000),
            priceMax: Number(document.getElementById("adm-max").value || 50000),
            openHours: document.getElementById("adm-hours").value.trim() || "07:00 - 21:00",
            description: document.getElementById("adm-desc").value.trim() || "Địa điểm ăn uống mới được thêm vào hệ thống."
        };

        if (editId) {
            await updatePlace(editId, payload);
            showAdminAlert("Đã cập nhật địa điểm vào cơ sở dữ liệu SQL thành công!");
        } else {
            await createPlace(payload);
            showAdminAlert("Đã thêm địa điểm mới vào cơ sở dữ liệu SQL thành công!");
        }

        resetForm();
        await renderTable();
    });

    await renderTable();
}

document.addEventListener("DOMContentLoaded", async () => {
    const health = await initCommon();
    const page = document.body.getAttribute("data-page");
    if (page === "home") await initHomePage();
    else if (page === "places") await initPlacesPage();
    else if (page === "detail") await initDetailPage();
    else if (page === "favorites") await initFavoritesPage();
    else if (page === "contact") await initContactPage();
    else if (page === "admin") await initAdminPage(health);
});
