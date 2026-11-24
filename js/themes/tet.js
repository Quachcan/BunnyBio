// js/themes/tet.js
// Theme Tết (html.tet) — giao diện ở css/tet.css.

// 6. Theme Tết: lời chúc + đèn lồng treo và pháo hoa trên nền
if (isTet) {
    applyTetText();
    spawnTetScenery();
}

function applyTetText() {
    const subtitle = document.querySelector(".subtitle");
    if (subtitle) {
        const greeting = document.createElement("div");
        greeting.className = "tet-greeting";
        i18n(greeting, "tet.greeting");
        subtitle.after(greeting);
    }

    const kaomoji = document.querySelector(".kaomoji");
    if (kaomoji) kaomoji.textContent = "🧧 ε ⋒ x ⋒ 3 🌸";

    setDonateLabel("fa-envelope", "donate.tet");
}

function spawnTetScenery() {
    // Đèn lồng đứng yên được khi giảm chuyển động (CSS tự tắt đung đưa)
    // [left, thời gian đung đưa, độ trễ]
    const lanterns = [["3vw", "3.4s", "0s"], ["11vw", "3.9s", "0.6s"], ["calc(97vw - 40px)", "3.6s", "0.3s"], ["calc(89vw - 40px)", "4.1s", "0.9s"]];
    lanterns.forEach(([left, duration, delay]) => {
        const lantern = document.createElement("div");
        lantern.className = "tet-lantern";
        lantern.style.left = left;
        lantern.style.setProperty("--lantern-duration", duration);
        lantern.style.setProperty("--lantern-delay", delay);
        document.body.appendChild(lantern);
    });

    if (prefersReducedMotion) return;

    // [top, left, màu, thời gian, độ trễ]
    const fireworks = [
        ["16vh", "14vw", "#ffcc4d", "3.2s", "0.5s"],
        ["10vh", "82vw", "#ff8fb1", "3.6s", "1.6s"],
        ["38vh", "88vw", "#ffd23f", "3.4s", "2.4s"],
        ["44vh", "8vw", "#ff6b6b", "3.8s", "1.1s"]
    ];
    fireworks.forEach(([top, left, color, duration, delay]) => {
        const fw = document.createElement("div");
        fw.className = "tet-firework";
        fw.style.top = top;
        fw.style.left = left;
        fw.style.color = color;
        fw.style.setProperty("--fw-duration", duration);
        fw.style.setProperty("--fw-delay", delay);
        document.body.appendChild(fw);
    });
}
