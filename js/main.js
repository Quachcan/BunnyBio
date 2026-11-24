// js/main.js
// Nạp cuối cùng: mọi phần đã dựng xong → bắt đầu màn mở đầu và dịch trang một lượt.

// Tells the failsafe timer in <head> that the entrance is running, so it
// doesn't yank the overlay away mid-animation.
window.__bioEntranceStarted = true;

// Start right away instead of on window "load": "load" waits for every image
// (QR codes included) and every CDN script, which could leave visitors staring
// at the loading screen for a long time — or forever if a CDN hangs.
// This script sits at the end of <body>, so all the elements already exist.
(() => {
    const overlay = document.getElementById("entrance-overlay");
    const backdrop = overlay.querySelector(".entrance-backdrop");
    const entranceLogo = document.querySelector(".entrance-logo");

    // The <head> failsafe already gave up on us (this file took >4s to arrive)
    // and showed the page without the animation — nothing left to do.
    if (!document.documentElement.classList.contains("js") || !entranceLogo) return;

    if (prefersReducedMotion) {
        skipEntrance(overlay, entranceLogo);
        return;
    }

    // Halloween có màn mở đầu riêng: đèn pin soi trong bóng tối rồi tìm ra avatar
    if (isHalloween) {
        runFlashlightEntrance(overlay, backdrop, entranceLogo);
        return;
    }

    startHoleTracking(backdrop, entranceLogo);

    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        overlay.removeEventListener("click", finish);
        document.removeEventListener("keydown", finish);
        finishEntrance(overlay, backdrop, entranceLogo);
    };

    const timer = setTimeout(finish, LOADING_DURATION_MS);
    // Tap/click/any key skips the rest of the loading screen.
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", finish);
})();

// Mọi phần tử đã dựng xong → dịch một lượt theo ngôn ngữ đang chọn
// (gồm cả các aria-label viết sẵn trong HTML của trình phát nhạc)
applyLanguage();
