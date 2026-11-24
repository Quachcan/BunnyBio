// js/i18n.js
// Song ngữ Việt / Anh: từ điển, hàm dịch, nhãn nút donate và nút đổi ngôn ngữ.

// --- Song ngữ Việt / Anh -------------------------------------------------------
// Chữ nào hiện cho khách thì lấy từ đây. {name}, {n} được thay bằng giá trị truyền vào.
const I18N = {
    vi: {
        "donate.default": "Tặng thỏ củ cà rốt 🐰",
        "donate.halloween": "Cho kẹo hay cà rốt? 🎃🐰",
        "donate.christmas": "Tặng thỏ quà Noel 🎁🐰",
        "donate.tet": "Lì xì cho thỏ 🧧🐰",
        "donate.gamer": "Nạp xu cho thỏ 🪙🐰",
        "donate.zoom": "Phóng to mã QR {name}",
        "donate.qrAlt": "Mã QR {name}",
        "donate.copy": "Sao chép STK",
        "donate.save": "Lưu QR",
        "donate.open": "Mở {name}",
        "donate.thanks": "Cảm ơn bạn đã nuôi thỏ 🐰",
        "donate.copied": "Đã sao chép số tài khoản ✓",
        "donate.copyFallback": "STK: {n}",
        "tet.greeting": "Chúc Mừng Năm Mới",
        "hint.tap": "chạm để vào 🎧",
        "hint.gamer": "nhấn để bắt đầu ♡",
        "gallery.label": "Ảnh nổi bật",
        "gallery.view": "Xem ảnh {n}",
        "photo.prev": "Ảnh trước",
        "photo.next": "Ảnh sau",
        "lightbox.label": "Xem ảnh",
        "lightbox.close": "Đóng",
        "avatar.switch": "Đổi ảnh đại diện",
        "music.region": "Trình phát nhạc",
        "music.start": "Bật nhạc nền",
        "music.play": "Phát nhạc nền",
        "music.pause": "Tạm dừng nhạc nền",
        "music.seek": "Tua nhạc",
        "music.prev": "Bài trước",
        "music.next": "Bài sau",
        "music.fallbackTitle": "Nhạc nền",
        "bunny.label": "Chú thỏ — chạm thử xem",
        "bunny.nom": "măm măm 🥕",
        "lang.switch": "Đổi ngôn ngữ"
    },
    en: {
        "donate.default": "Buy me a carrot 🐰",
        "donate.halloween": "Trick or carrot? 🎃🐰",
        "donate.christmas": "Gift me a carrot 🎁🐰",
        "donate.tet": "Lucky money for bunny 🧧🐰",
        "donate.gamer": "Insert coin 🪙🐰",
        "donate.zoom": "Enlarge {name} QR code",
        "donate.qrAlt": "{name} QR code",
        "donate.copy": "Copy account no.",
        "donate.save": "Save QR",
        "donate.open": "Open {name}",
        "donate.thanks": "Thanks for feeding the bunny 🐰",
        "donate.copied": "Account number copied ✓",
        "donate.copyFallback": "Account: {n}",
        "tet.greeting": "Happy Lunar New Year",
        "hint.tap": "tap to enter 🎧",
        "hint.gamer": "PRESS START ♡",
        "gallery.label": "Featured photos",
        "gallery.view": "View photo {n}",
        "photo.prev": "Previous photo",
        "photo.next": "Next photo",
        "lightbox.label": "Photo viewer",
        "lightbox.close": "Close",
        "avatar.switch": "Change profile photo",
        "music.region": "Music player",
        "music.start": "Play background music",
        "music.play": "Play music",
        "music.pause": "Pause music",
        "music.seek": "Seek",
        "music.prev": "Previous song",
        "music.next": "Next song",
        "music.fallbackTitle": "Background music",
        "bunny.label": "Bunny — give it a tap",
        "bunny.nom": "nom nom 🥕",
        "lang.switch": "Switch language"
    }
};

// Lần trước khách đã chọn thì giữ; chưa chọn thì theo ngôn ngữ trình duyệt (tiếng Việt → vi, còn lại → en)
let lang = (() => {
    try {
        const saved = localStorage.getItem("bio-lang");
        if (saved && I18N[saved]) return saved;
    } catch (err) { /* chế độ ẩn danh / chặn lưu trữ: bỏ qua */ }
    return (navigator.language || "").toLowerCase().startsWith("vi") ? "vi" : "en";
})();
document.documentElement.lang = lang;

function t(key, vars = {}) {
    const text = (I18N[lang] && I18N[lang][key]) || I18N.vi[key] || key;
    return text.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? vars[name] : ""));
}

// Gắn khoá dịch cho phần tử rồi ghi chữ vào. where: "text" (mặc định), "aria" hoặc "alt".
// Đổi ngôn ngữ thì applyLanguage() đọc lại các khoá này để cập nhật cả trang.
function i18n(el, key, vars, where = "text") {
    if (!el) return;
    el.dataset[`i18n${where === "text" ? "" : where[0].toUpperCase() + where.slice(1)}`] = key;
    if (vars) el.dataset.i18nVars = JSON.stringify(vars);
    const value = t(key, vars);
    if (where === "aria") el.setAttribute("aria-label", value);
    else if (where === "alt") el.alt = value;
    else el.textContent = value;
}

function applyLanguage() {
    document.documentElement.lang = lang;
    const vars = (el) => (el.dataset.i18nVars ? JSON.parse(el.dataset.i18nVars) : {});
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n, vars(el)); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria, vars(el))); });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => { el.alt = t(el.dataset.i18nAlt, vars(el)); });
}

// Chữ nút donate (mặc định hoặc theo theme) nằm trong <span> riêng để giữ icon bên cạnh
function setDonateLabel(icon, key) {
    const btn = document.getElementById("btn-donate");
    if (!btn) return;
    const iconEl = btn.querySelector("i");
    if (iconEl) iconEl.className = `fa-solid ${icon}`;
    i18n(btn.querySelector(".donate-label"), key);
}
setDonateLabel("fa-carrot", "donate.default");

// 13. Nút đổi ngôn ngữ VI / EN (góc trên bên trái). Lựa chọn được nhớ cho lần sau.
(() => {
    const switcher = document.createElement("div");
    switcher.className = "lang-switch";
    switcher.setAttribute("role", "group");
    i18n(switcher, "lang.switch", null, "aria");

    const buttons = ["vi", "en"].map((code) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = code.toUpperCase();
        button.lang = code;
        button.addEventListener("click", () => setLanguage(code));
        switcher.appendChild(button);
        return button;
    });

    const markActive = () => buttons.forEach((b) => {
        const active = b.lang === lang;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
    });

    function setLanguage(code) {
        if (code === lang) return;
        lang = code;
        try { localStorage.setItem("bio-lang", code); } catch (err) { /* không lưu được thì thôi */ }
        applyLanguage();
        markActive();
        track("Language switch", { lang: code });
    }

    markActive();
    document.body.appendChild(switcher);
})();
