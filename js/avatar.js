// js/avatar.js
// Avatar đổi ảnh luân phiên (từ BIO_CONFIG.avatarPhotos) — entrance.js gọi khi avatar đã vào chỗ.

// 8. Avatar đổi ảnh luân phiên — bấm để đổi, tự đổi mỗi 6 giây (dừng khi rê chuột)
const AVATAR_ROTATE_MS = 6000;
let avatarRotationStarted = false;

function initAvatarRotation() {
    const photos = ["images/Avatar.jpg", ...(CONFIG.avatarPhotos || [])];
    const wrapper = document.querySelector(".avatar-wrapper");
    const img = wrapper && wrapper.querySelector("img");
    if (avatarRotationStarted || photos.length < 2 || !img) return;
    avatarRotationStarted = true;

    photos.slice(1).forEach((src) => { new Image().src = src; }); // tải trước cho mượt

    const dotsBox = document.querySelector(".avatar-dots");
    const dots = photos.map((_, i) => {
        const dot = document.createElement("span");
        dot.style.animationDelay = `${i * 60}ms`;
        if (dotsBox) dotsBox.appendChild(dot);
        return dot;
    });

    let index = 0;
    let busy = false;
    let hovering = false;

    const show = (next) => {
        if (busy) return;
        busy = true;
        index = (next + photos.length) % photos.length;
        dots.forEach((dot, i) => dot.classList.toggle("active", i === index));

        // Ảnh mới mờ dần lên trên ảnh cũ, xong thì gán vào ảnh gốc và bỏ lớp phủ
        const layer = document.createElement("img");
        layer.className = "avatar-layer";
        layer.src = photos[index];
        layer.alt = "";
        wrapper.appendChild(layer);
        requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add("visible")));
        setTimeout(() => {
            img.src = photos[index];
            layer.remove();
            busy = false;
        }, 650);
    };

    dots[0].classList.add("active");
    wrapper.classList.add("has-photos");
    wrapper.setAttribute("role", "button");
    wrapper.setAttribute("tabindex", "0");
    i18n(wrapper, "avatar.switch", null, "aria");

    wrapper.addEventListener("click", () => show(index + 1));
    wrapper.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        show(index + 1);
    });
    wrapper.addEventListener("mouseenter", () => { hovering = true; });
    wrapper.addEventListener("mouseleave", () => { hovering = false; });

    if (!prefersReducedMotion) {
        setInterval(() => {
            if (!hovering && !document.hidden) show(index + 1);
        }, AVATAR_ROTATE_MS);
    }
}
