// js/bunny.js
// Con thỏ chạy dưới đáy trang — chạm vào thì nhảy, thả tim, măm cà rốt.

// 12. Con thỏ tương tác — chạm vào thì thỏ nhảy lên, thả tim; cứ 5 lần chạm thì được "măm" cà rốt
(() => {
    const bunny = document.querySelector(".bunny-runner");
    if (!bunny) return;
    i18n(bunny, "bunny.label", null, "aria");
    bunny.setAttribute("role", "button");

    // Thả vài emoji bay lên từ đỉnh đầu thỏ (dùng chung hiệu ứng .carrot-pop)
    const pop = (emoji, count, rect) => {
        for (let i = 0; i < count; i++) {
            const el = document.createElement("span");
            el.className = "carrot-pop";
            el.textContent = emoji;
            el.style.left = `${rect.left + rect.width / 2}px`;
            el.style.top = `${rect.top + rect.height * 0.25}px`;
            el.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}px`);
            el.style.setProperty("--dy", `${-60 - Math.random() * 50}px`);
            el.style.setProperty("--rot", `${(Math.random() - 0.5) * 60}deg`);
            el.style.animationDelay = `${i * 70}ms`;
            el.addEventListener("animationend", () => el.remove());
            document.body.appendChild(el);
        }
    };

    // Bong bóng thoại nhỏ phía trên thỏ
    const say = (text, rect) => {
        const bubble = document.createElement("div");
        bubble.className = "bunny-bubble";
        bubble.textContent = text;
        bubble.style.left = `${rect.left + rect.width / 2}px`;
        bubble.style.top = `${rect.top + rect.height * 0.15}px`;
        bubble.addEventListener("animationend", () => bubble.remove());
        document.body.appendChild(bubble);
    };

    let taps = 0;
    bunny.addEventListener("click", () => {
        taps++;
        const rect = bunny.getBoundingClientRect();

        // Nhảy bằng thuộc tính "translate" riêng, không đụng "transform" mà CSS đang dùng
        // để lật thỏ khi chạy ngược chiều
        if (!prefersReducedMotion && typeof bunny.animate === "function") {
            bunny.animate(
                [{ translate: "0 0" }, { translate: "0 -70px" }, { translate: "0 0" }],
                { duration: 600, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" }
            );
        }

        pop("💕", 3, rect);
        if (taps % 5 === 0) {
            pop("🥕", 1, rect);
            say(t("bunny.nom"), rect);
        }
    });
})();
