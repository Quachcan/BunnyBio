// js/entrance.js
// Màn mở đầu: loading (avatar nảy rồi bay vào), đèn pin Halloween, mở màn và hiện dần nội dung.
// Chỉ định nghĩa hàm — main.js mới là nơi bắt đầu chạy màn mở đầu.

// How long the loading screen (bounce + text fill) plays before the avatar
// leaps into place. Both the CSS text-fill animation and the JS timer below
// read from this single value so they can never drift out of sync.
const LOADING_DURATION_MS = 2000;
// How long the avatar takes to travel into place and then grow to full size.
const MORPH_DURATION_MS = 1100;
// Pause after the avatar has fully landed, before the page starts revealing —
// a little breathing room instead of revealing the instant it arrives.
const REVEAL_DELAY_MS = 750;
// How long the circular "iris" reveal (radiating out from the avatar) takes.
const REVEAL_DURATION_MS = 900;
// How much bigger the tracked hole is than the avatar's own silhouette —
// enough to see a ring of the real background around it while it bounces.
const HOLE_PADDING_PX = 26;
document.documentElement.style.setProperty("--loading-duration", `${LOADING_DURATION_MS / 1000}s`);
document.documentElement.style.setProperty("--reveal-duration", `${REVEAL_DURATION_MS / 1000}s`);

let holeTrackingRAF = null;

/**
 * Màn mở đầu Halloween: màn hình tối đen, một đốm đèn pin chớp chớp rồi lia qua
 * vài chỗ ngẫu nhiên trên trang (trang thật nằm sẵn phía sau bóng tối nên soi tới
 * đâu thấy tới đó), cuối cùng tìm thấy avatar, avatar "giật mình", rồi ánh sáng
 * lan ra cả màn hình. Dùng lại lỗ tròn của .entrance-backdrop (--reveal-x/y/radius),
 * chỉ thêm viền mờ (.flashlight) và một lớp ánh vàng ấm (.entrance-glow).
 * Chạm/bấm/nhấn phím bất kỳ lúc nào để bỏ qua.
 */
function runFlashlightEntrance(overlay, backdrop, entranceLogo) {
    const root = document.documentElement;
    const wrapper = document.querySelector(".avatar-wrapper");

    // Avatar nằm sẵn ở chỗ của nó, và (khác màn loading thường) nằm DƯỚI bóng tối
    root.classList.add("flashlight-entrance");
    entranceLogo.style.animation = "none";
    entranceLogo.classList.remove("entrance-logo");
    entranceLogo.alt = "Bunny Profile";
    wrapper.appendChild(entranceLogo);

    // Nội dung trang hiện sẵn phía sau bóng tối để đèn soi tới thấy được
    setTimeout(runEntranceSequence, 0);

    const loadingText = overlay.querySelector(".loading-text");
    if (loadingText) loadingText.style.display = "none";

    const glow = document.createElement("div");
    glow.className = "entrance-glow";
    backdrop.after(glow);
    backdrop.classList.add("flashlight");
    backdrop.style.transition = "none";

    // --reveal-radius được đăng ký với inherits:false, nên phải gán riêng cho từng lớp
    const setLight = (x, y, r) => {
        [backdrop, glow].forEach((el) => {
            el.style.setProperty("--reveal-x", `${x}px`);
            el.style.setProperty("--reveal-y", `${y}px`);
            el.style.setProperty("--reveal-radius", `${Math.max(r, 0)}px`);
        });
    };

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const beam = Math.max(55, Math.min(vw, vh) * 0.14);

    // Vài điểm ngẫu nhiên, cách nhau đủ xa để đèn lia qua lại rõ ràng
    const randomPoint = (prev) => {
        for (let i = 0; i < 20; i++) {
            const p = { x: vw * (0.1 + Math.random() * 0.8), y: vh * (0.12 + Math.random() * 0.76) };
            if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > Math.min(vw, vh) * 0.3) return p;
        }
        return { x: vw / 2, y: vh / 2 };
    };
    const points = [];
    for (let i = 0; i < 3; i++) points.push(randomPoint(points[i - 1]));

    // --- Vòng vẽ: mỗi khung hình đặt lỗ sáng theo state + rung nhẹ như cầm tay ---
    const state = { x: points[0].x, y: points[0].y, r: 0 };
    let tweenState = null;
    let frame = null;
    let cancelled = false;

    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const tween = (to, ms) => new Promise((resolve) => {
        tweenState = { from: { ...state }, to, start: performance.now(), ms, resolve };
    });
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const render = (now) => {
        if (tweenState) {
            const t = Math.min((now - tweenState.start) / tweenState.ms, 1);
            const k = ease(t);
            Object.keys(tweenState.to).forEach((key) => {
                state[key] = tweenState.from[key] + (tweenState.to[key] - tweenState.from[key]) * k;
            });
            if (t >= 1) {
                const done = tweenState.resolve;
                tweenState = null;
                done();
            }
        }
        const shake = state.r > beam * 1.5 ? 0 : 4; // soi trúng avatar rồi thì đứng yên
        setLight(state.x + Math.sin(now / 170) * shake, state.y + Math.cos(now / 230) * shake, state.r);
        frame = requestAnimationFrame(render);
    };
    setLight(state.x, state.y, 0);
    frame = requestAnimationFrame(render);

    // --- Kết thúc: ánh sáng lan ra cả màn hình từ chỗ đèn đang soi ---------------
    let revealed = false;
    const reveal = () => {
        if (revealed) return;
        revealed = true;
        cancelled = true;
        cancelAnimationFrame(frame);
        overlay.removeEventListener("click", reveal);
        document.removeEventListener("keydown", reveal);
        glow.style.opacity = "0";
        revealPage(overlay, backdrop);
        setTimeout(() => {
            root.classList.remove("flashlight-entrance");
            glow.remove();
        }, REVEAL_DURATION_MS);
    };
    overlay.addEventListener("click", reveal);
    document.addEventListener("keydown", reveal);

    // --- Kịch bản ----------------------------------------------------------------
    (async () => {
        await wait(600); // tối đen một nhịp

        // Đèn chớp chớp như sắp hết pin rồi mới sáng hẳn: [bật/tắt, giữ bao lâu]
        for (const [on, ms] of [[1, 70], [0, 110], [1, 50], [0, 220], [1, 0]]) {
            if (cancelled) return;
            state.r = on ? beam : 0;
            if (ms) await wait(ms);
        }

        for (const p of points.slice(1)) {
            await wait(280);
            if (cancelled) return;
            await tween({ x: p.x, y: p.y }, 650);
        }
        await wait(280);
        if (cancelled) return;

        // Tìm thấy avatar: lia tới, mở to đúng khung ảnh, avatar giật mình
        const rect = wrapper.getBoundingClientRect();
        await tween({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, 750);
        if (cancelled) return;
        await wait(150);
        await tween({ r: Math.hypot(rect.width, rect.height) / 2 + HOLE_PADDING_PX }, 450);
        if (cancelled) return;
        wrapper.classList.add("spotted");
        setTimeout(() => wrapper.classList.remove("spotted"), 900);
        await wait(800);
        reveal();
    })();
}

/**
 * No animation at all: put the avatar in its final home, drop the overlay and
 * show the page. Used for reduced-motion visitors and browsers without WAAPI.
 */
function skipEntrance(overlay, entranceLogo) {
    stopHoleTracking();
    const avatarWrapper = document.querySelector(".avatar-wrapper");
    if (entranceLogo && avatarWrapper) {
        entranceLogo.style.animation = "none";
        entranceLogo.classList.remove("entrance-logo");
        entranceLogo.alt = "Bunny Profile";
        avatarWrapper.appendChild(entranceLogo);
    }
    overlay.classList.add("hidden");
    // Đợi phần còn lại của file chạy xong (chèn lời chúc Tết, v.v.) rồi mới cho hiện dần,
    // vì đường giảm chuyển động gọi tới đây ngay khi file vừa bắt đầu chạy.
    setTimeout(runEntranceSequence, 0);
}

/**
 * Every frame, re-centers the backdrop's mask hole on the avatar's CURRENT
 * on-screen box (padded a bit) — whatever is moving it, CSS bounce or a WAAPI
 * flight animation, this doesn't care, it just reads the live position. That's
 * what makes the hole "chase" the avatar through both the bounce and the
 * later move-then-grow morph.
 */
function startHoleTracking(backdrop, avatarEl) {
    backdrop.style.transition = "none"; // snap every frame, no easing lag while tracking
    const tick = () => {
        const rect = avatarEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const enclosingRadius = Math.sqrt((rect.width / 2) ** 2 + (rect.height / 2) ** 2);

        backdrop.style.setProperty("--reveal-x", `${cx}px`);
        backdrop.style.setProperty("--reveal-y", `${cy}px`);
        backdrop.style.setProperty("--reveal-radius", `${enclosingRadius + HOLE_PADDING_PX}px`);

        holeTrackingRAF = requestAnimationFrame(tick);
    };
    tick();
}

function stopHoleTracking() {
    if (holeTrackingRAF) cancelAnimationFrame(holeTrackingRAF);
    holeTrackingRAF = null;
}

/**
 * Turns the loading-screen avatar into the real page avatar — literally the
 * same <img> element, not a lookalike copy that gets swapped in at the end.
 *
 * Technique: FLIP (First, Last, Invert, Play).
 *   First  — measure the element where it is now (small circle, in the overlay).
 *   Last   — actually move it into its final home (.avatar-wrapper) and measure
 *            where the browser now wants to render it (big rounded rect).
 *   Invert — since moving it snapped it straight to the "Last" box, immediately
 *            apply a transform that makes it LOOK like it's still at "First".
 *   Play   — animate that transform back to identity, so it visually grows/
 *            travels from First to Last — while being the one element the
 *            whole time. The hole-tracking loop above keeps following it the
 *            whole flight, so the reveal hole grows right along with it.
 */
function finishEntrance(overlay, backdrop, entranceLogo) {
    const avatarWrapper = document.querySelector(".avatar-wrapper");

    // Fallback for older browsers without Element.animate(), or if markup changed.
    if (!entranceLogo || !avatarWrapper || typeof entranceLogo.animate !== "function") {
        skipEntrance(overlay, entranceLogo);
        return;
    }

    // --- First -----------------------------------------------------------
    const firstRect = entranceLogo.getBoundingClientRect();

    // --- Last (do the real move) ------------------------------------------
    // Let the flight escape the wrapper's rounded-corner clipping while it's
    // still visually "outside" of it — restored once the animation lands.
    avatarWrapper.style.overflow = "visible";
    entranceLogo.style.animation = "none"; // hand off from the looping CSS bounce
    entranceLogo.classList.remove("entrance-logo");
    avatarWrapper.appendChild(entranceLogo); // now sized/positioned by ".avatar-wrapper img" rules

    const lastRect = entranceLogo.getBoundingClientRect();

    // --- Invert ------------------------------------------------------------
    const firstCenterX = firstRect.left + firstRect.width / 2;
    const firstCenterY = firstRect.top + firstRect.height / 2;
    const lastCenterX = lastRect.left + lastRect.width / 2;
    const lastCenterY = lastRect.top + lastRect.height / 2;

    const deltaX = firstCenterX - lastCenterX;
    const deltaY = firstCenterY - lastCenterY;
    const scaleX = firstRect.width / lastRect.width;
    const scaleY = firstRect.height / lastRect.height;

    // --- Play ----------------------------------------------------------
    // Two clearly separate phases instead of moving+growing at once:
    //   0 → 0.55   travel to the resting spot (with a little arc), still small & round
    //   0.55 → 1   now that it has arrived, grow into the full-size avatar
    const morph = entranceLogo.animate(
        [
            { transform: `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`, borderRadius: "50%", offset: 0, easing: "ease-out" },
            {
                transform: `translate(${deltaX * 0.45}px, ${deltaY * 0.45 - 50}px) scale(${scaleX}, ${scaleY})`,
                borderRadius: "50%",
                offset: 0.28,
                easing: "ease-in"
            },
            { transform: `translate(0px, 0px) scale(${scaleX}, ${scaleY})`, borderRadius: "50%", offset: 0.55, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
            // translateZ(20px) matches ".avatar-wrapper img" at rest, so there's no depth "pop" when the animation hands back to CSS.
            { transform: "translate(0px, 0px) scale(1, 1) translateZ(20px)", borderRadius: "16px", offset: 1 }
        ],
        { duration: MORPH_DURATION_MS, fill: "forwards" }
    );

    morph.onfinish = () => {
        avatarWrapper.style.overflow = ""; // back to the stylesheet's overflow: hidden
        entranceLogo.alt = "Bunny Profile"; // it's the real avatar now, not a loading spinner

        // Release the animation's hold on transform/border-radius so the
        // stylesheet (and its :hover rule) takes back over cleanly.
        morph.cancel();

        // The hole is now sized/positioned exactly on the landed avatar
        // (last tracked frame) — stop chasing it and hold it right there.
        stopHoleTracking();

        // Give it a beat to land before the page starts revealing.
        setTimeout(() => revealPage(overlay, backdrop), REVEAL_DELAY_MS);
    };
}

/**
 * Grows the already-avatar-sized hole out to cover the whole screen, so the
 * page finishes revealing starting from right where the avatar is.
 */
function revealPage(overlay, backdrop) {
    // Transition is back on (tracking turned it off) — animate from wherever
    // the last tracked frame left --reveal-radius out to a screen-covering size.
    backdrop.style.transition = "";
    backdrop.style.setProperty("--reveal-radius", "150vmax");

    // Fade the loading text out right away instead of leaving it sitting on
    // top of the now-visible page until the whole overlay disappears later.
    // Same for the "tap to enter" music hint, if it was shown.
    overlay.querySelectorAll(".loading-text, .entrance-hint").forEach((el) => { el.style.opacity = "0"; });

    runEntranceSequence();

    setTimeout(() => overlay.classList.add("hidden"), REVEAL_DURATION_MS);
}

function runEntranceSequence() {
    const sequence = [
        document.querySelector(".title"),
        document.querySelector(".subtitle"),
        document.querySelector(".tet-greeting"), // chỉ có khi bật theme Tết
        document.querySelector(".tagline"),
        document.querySelector(".gamer-hud"), // chỉ có khi bật theme gamer
        document.querySelector(".gallery"),
        document.querySelector(".talks-text"),
        ...document.querySelectorAll(".link-btn"),
        document.querySelector(".donate-wrapper")
    ];

    sequence.forEach((el, index) => {
        if (!el) return;
        setTimeout(() => {
            el.classList.add("fade-in");
        }, index * 100);
    });

    // Avatar đã nằm đúng chỗ trong .avatar-wrapper → giờ mới bật đổi ảnh luân phiên
    initAvatarRotation();
}
