// js/themes/christmas.js
// Theme Giáng sinh (html.christmas) — giao diện ở css/christmas.css.

// 5. Theme Giáng sinh: đổi chữ + sao lấp lánh và nền tuyết dưới chân thỏ
if (isChristmas) {
    applyChristmasText();
    spawnChristmasScenery();
}

function applyChristmasText() {
    const kaomoji = document.querySelector(".kaomoji");
    if (kaomoji) kaomoji.textContent = "🎄 ε ⋒ x ⋒ 3 ❄️";

    setDonateLabel("fa-gift", "donate.christmas");
}

function spawnChristmasScenery() {
    // Nền tuyết đứng yên nên vẫn hiện cả khi giảm chuyển động (CSS tự tắt nhấp nháy của sao)
    const ground = document.createElement("div");
    ground.className = "christmas-snowground";
    document.body.appendChild(ground);

    // [top, left, thời gian nhấp nháy, độ trễ]
    const stars = [
        ["6vh", "8vw", "2.2s", "0s"],
        ["14vh", "88vw", "2.8s", "0.7s"],
        ["4vh", "62vw", "2.5s", "1.3s"],
        ["24vh", "20vw", "3s", "0.4s"],
        ["30vh", "78vw", "2.4s", "1.8s"]
    ];
    stars.forEach(([top, left, duration, delay]) => {
        const star = document.createElement("div");
        star.className = "christmas-star";
        star.style.top = top;
        star.style.left = left;
        star.style.setProperty("--star-duration", duration);
        star.style.setProperty("--star-delay", delay);
        document.body.appendChild(star);
    });
}
