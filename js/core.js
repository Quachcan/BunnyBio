// js/core.js
// Nền tảng dùng chung cho mọi file: cờ theme, cấu hình, thống kê, nút biểu tượng.
// Nạp đầu tiên (ngay sau config.js) — các file sau dùng các biến/hàm ở đây.

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Theme theo mùa: bật/tắt bởi script trong <head> (theo ngày, hoặc ?theme=...)
const isHalloween = document.documentElement.classList.contains("halloween");
const isChristmas = document.documentElement.classList.contains("christmas");
const isTet = document.documentElement.classList.contains("tet");
const isGamer = document.documentElement.classList.contains("gamer");

// Nội dung tuỳ chỉnh từ js/config.js (ảnh avatar, gallery, nhạc). Thiếu file thì coi như trống.
const CONFIG = typeof BIO_CONFIG !== "undefined" ? BIO_CONFIG : {};

// Ghi một sự kiện vào Vercel Web Analytics (window.va được tạo trong <head>).
// Lưu ý: theo bảng giá Vercel, sự kiện tuỳ chỉnh chỉ được ghi ở gói Pro trở lên;
// gói Hobby (miễn phí) vẫn đếm lượt xem trang, còn các lệnh này chỉ đơn giản là bị bỏ qua.
function track(name, data) {
    if (typeof window.va === "function") window.va("event", { name, data });
}

// labelKey: khoá trong I18N (nút chỉ có biểu tượng nên cần aria-label cho trình đọc màn hình)
function createIconButton(className, icon, labelKey) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    i18n(button, labelKey, null, "aria");
    button.innerHTML = `<i class="fa-solid ${icon}"></i>`;
    return button;
}

// 14. Thống kê lượt bấm — link nào được bấm nhiều nhất, có ai mở donate / sao chép STK...
// (Gửi tới Vercel Web Analytics qua track(); xem lưu ý về gói Pro ở hàm track.)
document.addEventListener("click", (e) => {
    const link = e.target.closest(".links-container a.link-btn");
    if (link) {
        track("Link click", { link: new URL(link.href).hostname.replace(/^www\./, "") });
        return;
    }
    if (e.target.closest("#btn-donate")) {
        track("Donate toggle");
        return;
    }
    const tagged = e.target.closest("[data-track]");
    if (tagged) track(tagged.dataset.track, tagged.dataset.trackMethod ? { method: tagged.dataset.trackMethod } : undefined);
});
