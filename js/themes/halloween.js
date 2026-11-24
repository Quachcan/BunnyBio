// js/themes/halloween.js
// Theme Halloween (html.halloween) — giao diện ở css/halloween.css.

// 4. Theme Halloween: đổi chữ + thả vài con ma, con dơi trôi trên nền
if (isHalloween) {
    applyHalloweenText();
    if (!prefersReducedMotion) spawnHalloweenCritters();
}

function applyHalloweenText() {
    const kaomoji = document.querySelector(".kaomoji");
    if (kaomoji) kaomoji.textContent = "👻 ε ⋒ x ⋒ 3 🎃";

    setDonateLabel("fa-carrot", "donate.halloween");
}

function spawnHalloweenCritters() {
    // [top, left, quãng trôi ngang, thời gian, độ trễ]
    const ghosts = [
        ["68vh", "4vw", "38vw", "24s", "1s"],
        ["30vh", "70vw", "-30vw", "28s", "9s"],
        ["85vh", "45vw", "-36vw", "26s", "16s"]
    ];
    ghosts.forEach(([top, left, dx, duration, delay]) => {
        const ghost = document.createElement("div");
        ghost.className = "halloween-ghost";
        ghost.style.top = top;
        ghost.style.left = left;
        ghost.style.setProperty("--ghost-dx", dx);
        ghost.style.setProperty("--ghost-duration", duration);
        ghost.style.setProperty("--ghost-delay", delay);
        document.body.appendChild(ghost);
    });

    // [top, thời gian bay ngang, độ trễ]
    const bats = [["12vh", "14s", "3s"], ["22vh", "19s", "10s"]];
    bats.forEach(([top, duration, delay]) => {
        const bat = document.createElement("div");
        bat.className = "halloween-bat";
        bat.style.top = top;
        bat.style.setProperty("--bat-duration", duration);
        bat.style.setProperty("--bat-delay", delay);
        document.body.appendChild(bat);
    });
}
