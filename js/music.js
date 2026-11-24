// js/music.js
// Mini player nhạc nền + playlist (từ BIO_CONFIG.music).

// 10. Mini player nhạc nền — tự phát khi được phép, không thì phát ở lần chạm đầu tiên.
// Đang phát thì mở rộng thành thanh có tên bài + timeline để tua; tạm dừng thì vài giây sau thu gọn lại.
const MUSIC_COLLAPSE_MS = 4000;
const MUSIC_VOLUME = 0.4;
const MUSIC_FADE_MS = 2000;

(() => {
    // CONFIG.music là danh sách bài [{ src, title }] (vẫn nhận kiểu cũ: một đường dẫn duy nhất)
    const tracks = Array.isArray(CONFIG.music)
        ? CONFIG.music.filter((t) => t && t.src)
        : CONFIG.music ? [{ src: CONFIG.music, title: CONFIG.musicTitle }] : [];
    if (!tracks.length) return;

    const audio = new Audio(tracks[0].src);
    // 1 bài thì lặp lại bài đó; nhiều bài thì hết bài tự chuyển sang bài kế (xoay vòng)
    audio.loop = tracks.length === 1;
    audio.volume = MUSIC_VOLUME;
    audio.preload = "none";

    const player = document.createElement("div");
    player.className = "music-player";
    player.setAttribute("role", "region");
    i18n(player, "music.region", null, "aria");
    player.innerHTML = `
        <div class="music-panel">
            <div class="music-meta">
                <span class="music-eq" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="music-title"></span>
                <span class="music-skip">
                    <button type="button" class="music-prev" data-i18n-aria="music.prev" aria-label="Bài trước"><i class="fa-solid fa-backward-step"></i></button>
                    <button type="button" class="music-next" data-i18n-aria="music.next" aria-label="Bài sau"><i class="fa-solid fa-forward-step"></i></button>
                </span>
            </div>
            <input type="range" class="music-seek" min="0" max="0" step="0.1" value="0" data-i18n-aria="music.seek" aria-label="Tua nhạc" disabled>
            <div class="music-times"><span class="music-current">0:00</span><span class="music-duration">--:--</span></div>
        </div>`;
    const toggle = createIconButton("music-toggle", "fa-music", "music.start");
    toggle.dataset.track = "Music button";
    toggle.setAttribute("aria-pressed", "false");
    player.appendChild(toggle);
    document.body.appendChild(player);
    document.body.classList.add("has-music-player");

    const icon = toggle.querySelector("i");
    const seek = player.querySelector(".music-seek");
    const current = player.querySelector(".music-current");
    const duration = player.querySelector(".music-duration");
    const title = player.querySelector(".music-title");
    player.querySelector(".music-skip").hidden = tracks.length < 2;

    const formatTime = (seconds) => {
        if (!isFinite(seconds)) return "--:--";
        const s = Math.floor(seconds);
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };

    const showProgress = (time) => {
        const total = audio.duration || 0;
        seek.value = time;
        seek.style.setProperty("--progress", total ? `${(time / total) * 100}%` : "0%");
        current.textContent = formatTime(time);
    };

    // --- Mở rộng / thu gọn ------------------------------------------------
    let started = false;
    let hovering = false;
    let collapseTimer = null;

    const expand = () => {
        clearTimeout(collapseTimer);
        player.classList.add("expanded");
    };
    const collapseLater = (delay) => {
        clearTimeout(collapseTimer);
        collapseTimer = setTimeout(() => {
            // Chỉ giữ mở khi đang thao tác bằng bàn phím (:focus-visible), bấm chuột thì vẫn thu gọn
            if (audio.paused && !hovering && !player.querySelector(":focus-visible")) {
                player.classList.remove("expanded");
            }
        }, delay);
    };

    player.addEventListener("mouseenter", () => {
        hovering = true;
        if (started) expand();
    });
    player.addEventListener("mouseleave", () => {
        hovering = false;
        if (audio.paused) collapseLater(1500);
    });

    // --- Phát / tạm dừng --------------------------------------------------
    const setPlaying = (playing) => {
        player.classList.toggle("playing", playing);
        icon.className = `fa-solid ${playing ? "fa-pause" : started ? "fa-play" : "fa-music"}`;
        toggle.setAttribute("aria-pressed", String(playing));
        i18n(toggle, playing ? "music.pause" : "music.play", null, "aria");
        if (playing) expand();
        else collapseLater(MUSIC_COLLAPSE_MS);
    };

    // Nhạc to dần từ 0 lên MUSIC_VOLUME thay vì phát ầm lên ngay.
    // Dùng setInterval chứ không dùng requestAnimationFrame: rAF có thể bị trình duyệt
    // tạm ngưng (tab chưa hiện, webview trong app...) làm âm lượng kẹt ở 0 → phát mà không có tiếng.
    let fadeTimer = null;
    const fadeIn = () => {
        clearInterval(fadeTimer);
        const startAt = Date.now();
        audio.volume = 0;
        fadeTimer = setInterval(() => {
            const t = Math.min((Date.now() - startAt) / MUSIC_FADE_MS, 1);
            audio.volume = MUSIC_VOLUME * t;
            if (t >= 1) clearInterval(fadeTimer);
        }, 50);
    };

    // Lần phát gần nhất có nằm trong một thao tác thật của khách (chạm/bấm/phím) không
    let startedWithGesture = false;

    // Trả về true nếu phát được (trình duyệt có thể chặn khi khách chưa chạm/bấm gì)
    const play = () => {
        const withGesture = Boolean(navigator.userActivation && navigator.userActivation.isActive);
        return audio.play().then(() => {
            started = true;
            startedWithGesture = withGesture;
            fadeIn();
            return true;
        }).catch(() => false);
    };

    // Khách đã tự bấm tạm dừng thì không bao giờ tự bật lại nữa
    let userPaused = false;

    toggle.addEventListener("click", () => {
        if (audio.paused) {
            userPaused = false;
            play();
        } else {
            userPaused = true;
            audio.pause();
        }
    });
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));

    // --- Tự phát -------------------------------------------------------------
    // 1) Thử phát ngay khi trang load (Chrome đôi khi cho phép với khách quen).
    // 2) Bị chặn thì phát ở lần chạm/bấm/nhấn phím đầu tiên ở bất kỳ đâu trên trang
    //    — kể cả chạm vào màn loading để bỏ qua, nhạc vào đúng lúc avatar bay lên.
    // Chỉ những sự kiện trình duyệt coi là "thao tác thật" (pointerdown khi chạm thì không tính)
    const unlockEvents = ["touchend", "click", "keydown"];
    const stopListening = () => unlockEvents.forEach((type) => document.removeEventListener(type, onFirstInteraction, true));
    const onFirstInteraction = (e) => {
        // Bấm thẳng vào nút ♪ thì để nút tự xử lý, tránh vừa bật đã tắt
        if (player.contains(e.target) || userPaused) { stopListening(); return; }

        if (!audio.paused) {
            // Nhạc đã "phát" từ lúc load mà khách chưa chạm gì: vài trình duyệt (nhất là
            // trình duyệt trong app trên Android) cho chạy nhưng tắt tiếng tới khi có thao tác thật.
            // Phát lại ngay trong lần chạm này (giữ nguyên vị trí bài) để chắc chắn có tiếng.
            if (!startedWithGesture) {
                audio.pause();
                play();
            }
            stopListening();
            return;
        }
        play().then((ok) => { if (ok) stopListening(); });
    };
    unlockEvents.forEach((type) => document.addEventListener(type, onFirstInteraction, true));

    play().then((ok) => {
        // Chỉ thôi chờ lần chạm đầu khi chắc chắn nhạc có tiếng. Phát được mà chưa có
        // thao tác thật thì vẫn chờ, vì có thể đang bị trình duyệt tắt tiếng (xem ở trên).
        if (ok && startedWithGesture) {
            stopListening();
            return;
        }
        // Gợi ý khách chạm vào màn loading (nếu màn loading vẫn còn đang hiện)
        const overlay = document.getElementById("entrance-overlay");
        if (overlay && !overlay.classList.contains("hidden")) {
            const hint = document.createElement("div");
            hint.className = "entrance-hint";
            i18n(hint, isGamer ? "hint.gamer" : "hint.tap");
            overlay.appendChild(hint);
        }
    });

    // --- Timeline ----------------------------------------------------------
    let dragging = false;

    audio.addEventListener("loadedmetadata", () => {
        seek.max = audio.duration;
        seek.disabled = false;
        duration.textContent = formatTime(audio.duration);
    });
    audio.addEventListener("timeupdate", () => {
        if (!dragging) showProgress(audio.currentTime);
    });

    // Kéo thanh tua: cập nhật số giây ngay, thả tay mới nhảy nhạc tới đó
    seek.addEventListener("input", () => {
        dragging = true;
        showProgress(Number(seek.value));
    });
    seek.addEventListener("change", () => {
        audio.currentTime = Number(seek.value);
        dragging = false;
    });

    // --- Playlist ------------------------------------------------------------
    let trackIndex = 0;

    const showTrack = () => {
        const name = tracks[trackIndex].title;
        if (name) {
            delete title.dataset.i18n; // tên bài thật thì không dịch
            title.textContent = CONFIG.musicArtist ? `${name} · ${CONFIG.musicArtist}` : name;
        } else {
            i18n(title, "music.fallbackTitle");
        }
        title.title = title.textContent; // tên dài bị cắt "..." thì rê chuột vẫn xem đủ
    };

    const switchTrack = (index) => {
        const wasPlaying = !audio.paused;
        trackIndex = (index + tracks.length) % tracks.length;
        audio.src = tracks[trackIndex].src;
        seek.disabled = true;
        duration.textContent = "--:--";
        showProgress(0);
        showTrack();
        if (wasPlaying) play();
    };

    showTrack();

    player.querySelector(".music-prev").addEventListener("click", () => {
        // Giống app nghe nhạc: đã nghe quá 3 giây thì "bài trước" quay về đầu bài đang nghe
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            return;
        }
        switchTrack(trackIndex - 1);
    });
    player.querySelector(".music-next").addEventListener("click", () => switchTrack(trackIndex + 1));

    // Hết bài thì tự sang bài kế (chỉ xảy ra khi có từ 2 bài, vì 1 bài thì audio.loop)
    audio.addEventListener("ended", () => {
        switchTrack(trackIndex + 1);
        play();
    });
})();
