// js/themes/gamer.js
// Theme Gamer Girl (html.gamer) — giao diện ở css/gamer.css.

// 7. Theme Gamer Girl: thẻ nhân vật HP/MP/XP, lưới synthwave, chữ game trôi, tay cầm neon

// Chỉ số trên thẻ nhân vật — sửa thoải mái cho vui
const GAMER_PROFILE = {
    name: "BUNNY",
    level: "LVL 99 // IDOL CLASS",
    bars: [
        { key: "hp", label: "HP", value: 96, text: "♥ 999" },
        { key: "mp", label: "MP", value: 72, text: "✧ 720" },
        { key: "xp", label: "XP", value: 84, text: "★ 8.4K" }
    ]
};

if (isGamer) {
    setDonateLabel("fa-gamepad", "donate.gamer");
    const kaomoji = document.querySelector(".kaomoji");
    if (kaomoji) kaomoji.textContent = "🎮 ε ⋒ x ⋒ 3 ♡";
    buildGamerHud();
    spawnGamerScenery();
}

function buildGamerHud() {
    const tagline = document.querySelector(".tagline");
    if (!tagline) return;

    const hud = document.createElement("div");
    hud.className = "gamer-hud";
    hud.setAttribute("aria-hidden", "true"); // trang trí, trình đọc màn hình bỏ qua

    const head = document.createElement("div");
    head.className = "hud-head";
    head.innerHTML = '<span class="hud-name"></span><span class="hud-class"></span>';
    head.querySelector(".hud-name").textContent = GAMER_PROFILE.name;
    head.querySelector(".hud-class").textContent = GAMER_PROFILE.level;
    hud.appendChild(head);

    GAMER_PROFILE.bars.forEach((bar) => {
        const row = document.createElement("div");
        row.className = `hud-bar ${bar.key}`;
        row.innerHTML = '<span class="label"></span><span class="track"><span class="fill"></span></span><span class="num"></span>';
        row.querySelector(".label").textContent = bar.label;
        row.querySelector(".num").textContent = bar.text;
        row.querySelector(".fill").style.setProperty("--value", `${bar.value}%`);
        hud.appendChild(row);
    });

    tagline.after(hud);
}

function spawnGamerScenery() {
    // Lưới neon chạy về phía trước kiểu synthwave
    const grid = document.createElement("div");
    grid.className = "gamer-grid";
    document.body.appendChild(grid);

    // Chữ game mờ trôi lơ lửng trên nền (giống dòng code trong theme gốc, nhưng dễ thương hơn)
    const words = [
        "♡ +1", "combo x2 ✧", "LVL UP!", "GG ♡", "1UP", "press START",
        "bunny.hop()", "HP ♥♥♥", "save(slot = ♡)", "✦ crit!", "♪ 6.0.6", "♪ nguyệt",
        "coin x99", "ready? ♡"
    ];
    const colors = ["#ff4fd8", "#5ef2ff", "#b98cff", "#ffe066"];
    words.forEach((word, i) => {
        const el = document.createElement("span");
        el.className = "gamer-float";
        el.textContent = word;
        // Rải đều trong 2 cột hai bên, chừa giữa cho nội dung
        const leftSide = i % 2 === 0;
        el.style.left = `${leftSide ? 2 + Math.random() * 18 : 78 + Math.random() * 16}vw`;
        el.style.top = `${6 + (i / words.length) * 86 + Math.random() * 4}vh`;
        el.style.setProperty("--float-color", colors[i % colors.length]);
        el.style.setProperty("--float-opacity", (0.16 + Math.random() * 0.16).toFixed(2));
        el.style.setProperty("--float-duration", `${6 + Math.random() * 6}s`);
        el.style.setProperty("--float-delay", `${-Math.random() * 6}s`);
        document.body.appendChild(el);
    });

    // Tay cầm neon: nút chữ thập cyan, 4 nút màu pastel, trái tim ở giữa
    const pad = document.createElement("div");
    pad.className = "gamer-pad";
    pad.setAttribute("aria-hidden", "true");
    pad.innerHTML = `
        <svg viewBox="0 0 220 120" fill="none" stroke-linejoin="round">
            <path d="M60 20H160C190 20 205 40 210 70C214 95 200 110 185 108C172 106 162 92 150 82H70C58 92 48 106 35 108C20 110 6 95 10 70C15 40 30 20 60 20Z"
                  stroke="#ff4fd8" stroke-width="4" fill="rgba(255,79,216,0.06)"/>
            <path d="M56 40h14v12h12v14h-12v12h-14v-12h-12v-14h12z" stroke="#5ef2ff" stroke-width="3.5"/>
            <circle cx="160" cy="44" r="6" fill="#ffe066"/>
            <circle cx="174" cy="58" r="6" fill="#ff4fd8"/>
            <circle cx="160" cy="72" r="6" fill="#7dffb2"/>
            <circle cx="146" cy="58" r="6" fill="#b98cff"/>
            <path d="M110 66l-9-8a5.5 5.5 0 1 1 9-6 5.5 5.5 0 1 1 9 6z" fill="#ff4fd8"/>
        </svg>
        <div class="gamer-pad-caption">♡ PLAYER 1 READY</div>`;
    document.body.appendChild(pad);
}
