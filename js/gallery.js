// js/gallery.js
// Gallery ảnh nổi bật (từ BIO_CONFIG.galleryPhotos).

// Dựng gallery ngay từ đầu để nó có mặt trong chuỗi hiện dần (runEntranceSequence),
// kể cả khi màn loading bị bỏ qua ngay lập tức (giảm chuyển động).
buildGallery();

// 7. Gallery ảnh nổi bật — dựng từ CONFIG.galleryPhotos, bấm ảnh để xem lớn
function buildGallery() {
    const photos = CONFIG.galleryPhotos || [];
    const anchor = document.querySelector(".talks-text");
    if (!photos.length || !anchor) return;

    const gallery = document.createElement("section");
    gallery.className = "gallery";
    i18n(gallery, "gallery.label", null, "aria");

    const track = document.createElement("div");
    track.className = "gallery-track";

    photos.forEach((src, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "gallery-item";
        i18n(item, "gallery.view", { n: index + 1 }, "aria");

        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.draggable = false;

        item.appendChild(img);
        item.addEventListener("click", () => openLightbox(photos, index));
        track.appendChild(item);
    });

    const prev = createIconButton("gallery-nav gallery-prev", "fa-chevron-left", "photo.prev");
    const next = createIconButton("gallery-nav gallery-next", "fa-chevron-right", "photo.next");
    const step = () => track.clientWidth * 0.8;
    prev.addEventListener("click", () => track.scrollBy({ left: -step() }));
    next.addEventListener("click", () => track.scrollBy({ left: step() }));

    // Ẩn nút trái/phải khi đã cuộn tới đầu/cuối dải ảnh
    const updateNav = () => {
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    track.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    requestAnimationFrame(updateNav);

    gallery.append(track, prev, next);
    anchor.before(gallery);

    // Ảnh hiện dần (mờ → rõ) khi cuộn tới
    const items = track.querySelectorAll(".gallery-item");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, { root: track, rootMargin: "0px 60px", threshold: 0.2 });
        items.forEach((item) => observer.observe(item));
    } else {
        items.forEach((item) => item.classList.add("is-visible"));
    }

    // Cản bớt việc chuột phải → "Lưu ảnh" (chỉ là rào nhẹ, watermark mới là cách chắc chắn)
    gallery.addEventListener("contextmenu", (e) => e.preventDefault());
}
