// js/lightbox.js
// Khung xem ảnh toàn màn hình — dùng cho gallery và phóng to mã QR.

let lightbox = null;

// options.protect = false: cho phép nhấn giữ/chuột phải để lưu ảnh (dùng cho mã QR)
function openLightbox(photos, startIndex, options = {}) {
    if (!lightbox) lightbox = createLightbox();
    lightbox.photos = photos;
    lightbox.protect = options.protect !== false;
    lightbox.show(startIndex);
    lightbox.el.classList.add("open");
    lightbox.lastFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    lightbox.closeBtn.focus();
}

function createLightbox() {
    const el = document.createElement("div");
    el.className = "lightbox";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    i18n(el, "lightbox.label", null, "aria");

    const img = document.createElement("img");
    img.className = "lightbox-img";
    img.alt = "";
    img.draggable = false;

    const closeBtn = createIconButton("lightbox-btn lightbox-close", "fa-xmark", "lightbox.close");
    const prevBtn = createIconButton("lightbox-btn lightbox-prev", "fa-chevron-left", "photo.prev");
    const nextBtn = createIconButton("lightbox-btn lightbox-next", "fa-chevron-right", "photo.next");
    const counter = document.createElement("div");
    counter.className = "lightbox-counter";

    el.append(img, closeBtn, prevBtn, nextBtn, counter);
    document.body.appendChild(el);

    const box = { el, closeBtn, photos: [], index: 0, lastFocus: null, protect: true };

    box.show = (index) => {
        const total = box.photos.length;
        box.index = (index + total) % total;
        img.classList.add("switching");
        // Đổi ảnh khi ảnh cũ đã mờ đi, tránh giật
        setTimeout(() => {
            img.onload = () => img.classList.remove("switching");
            img.src = box.photos[box.index];
            if (img.complete) img.classList.remove("switching");
        }, el.classList.contains("open") ? 150 : 0);
        counter.textContent = `${box.index + 1} / ${total}`;
        const single = total < 2;
        prevBtn.hidden = single;
        nextBtn.hidden = single;
    };

    const close = () => {
        el.classList.remove("open");
        document.body.style.overflow = "";
        if (box.lastFocus) box.lastFocus.focus();
    };

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => box.show(box.index - 1));
    nextBtn.addEventListener("click", () => box.show(box.index + 1));
    // Bấm ra vùng tối bên ngoài ảnh cũng đóng
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    el.addEventListener("contextmenu", (e) => { if (box.protect) e.preventDefault(); });

    document.addEventListener("keydown", (e) => {
        if (!el.classList.contains("open")) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft") box.show(box.index - 1);
        if (e.key === "ArrowRight") box.show(box.index + 1);
    });

    // Vuốt trái/phải trên điện thoại để chuyển ảnh
    let touchX = null;
    el.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) box.show(box.index + (dx < 0 ? 1 : -1));
        touchX = null;
    });

    return box;
}
