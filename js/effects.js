// js/effects.js
// Hiệu ứng nền: nghiêng 3D (VanillaTilt), hạt nền (particles.js) theo theme, spotlight theo chuột.

// Thư viện CDN được tải bằng "defer" (sau file này), nên phải đợi DOMContentLoaded
// mới chắc chắn chúng đã chạy xong. Người dùng bật giảm chuyển động thì bỏ qua cả hai.
document.addEventListener("DOMContentLoaded", () => {
    if (prefersReducedMotion) return;
    initTilt();
    initParticles();
});

// 2. Khởi tạo hiệu ứng nghiêng 3D
function initTilt() {
    if (typeof VanillaTilt !== "undefined") {
        VanillaTilt.init(document.querySelectorAll(".link-btn, .avatar-wrapper"), {
            max: 12,
            speed: 400,
            glare: true,
            "max-glare": 0.25,
            perspective: 1000
        });
    }
}

// 3. Khởi tạo hệ thống hạt nền (Particles)
function initParticles() {
    if (typeof particlesJS === "undefined") return;

    const config = {
        "particles": {
            "number": { "value": 50, "density": { "enable": true, "value_area": 800 } },
            "color": { "value": "#ffffff" },
            "shape": { "type": "circle" },
            "opacity": {
                "value": 0.2,
                "random": true,
                "anim": { "enable": true, "speed": 1, "opacity_min": 0.05, "sync": false }
            },
            "size": {
                "value": 2,
                "random": true
            },
            "line_linked": {
                "enable": true,
                "distance": 150,
                "color": "#ffffff",
                "opacity": 0.1,
                "width": 1
            },
            "move": {
                "enable": true,
                "speed": 1,
                "direction": "none",
                "random": true,
                "out_mode": "out"
            }
        },
        "interactivity": {
            "detect_on": "window",
            "events": {
                "onhover": { "enable": true, "mode": "grab" },
                "resize": true
            },
            "modes": {
                "grab": { "distance": 150, "line_linked": { "opacity": 0.3 } },
                "repulse": { "distance": 90, "duration": 0.4 }
            }
        },
        "retina_detect": true
    };
    const p = config.particles;

    if (isHalloween) {
        // Đốm ma trơi cam/xanh/tím bay lên, nối nhau bằng mạng nhện tím
        p.color.value = ["#ff7518", "#7cff4f", "#b48cff"];
        p.opacity.value = 0.45;
        p.size.value = 3;
        p.line_linked.color = "#9b4dff";
        p.line_linked.opacity = 0.15;
        p.move.direction = "top";
    }

    if (isChristmas) {
        // Tuyết rơi: nhiều hạt hơn, to hơn, không nối dây; rê chuột thì tuyết dạt ra
        p.number.value = 90;
        p.opacity.value = 0.75;
        p.opacity.anim.enable = false;
        p.size.value = 3.5;
        p.line_linked.enable = false;
        p.move.direction = "bottom";
        p.move.speed = 1.3;
        config.interactivity.events.onhover.mode = "repulse";
    }

    if (isTet) {
        // Cánh hoa mai vàng + hoa đào hồng rơi chéo theo gió
        p.number.value = 45;
        p.color.value = ["#ffd23f", "#ffe680", "#ff8fb1", "#ffb7c5"];
        p.opacity.value = 0.85;
        p.opacity.anim.enable = false;
        p.size.value = 4.5;
        p.line_linked.enable = false;
        p.move.direction = "bottom-right";
        p.move.speed = 1.4;
        config.interactivity.events.onhover.mode = "repulse";
    }

    if (isGamer) {
        // Ngôi sao lấp lánh hồng / tím / cyan, nối nhau bằng tia neon hồng mờ
        p.number.value = 55;
        p.color.value = ["#ff4fd8", "#b98cff", "#5ef2ff", "#ffe066"];
        p.shape.type = ["star", "circle"];
        p.opacity.value = 0.6;
        p.size.value = 3;
        p.line_linked.color = "#ff4fd8";
        p.line_linked.opacity = 0.14;
    }

    particlesJS("particles-js", config);
}

// 9. Spotlight: vầng sáng mờ chạy theo con trỏ trên nền (chỉ máy có chuột)
(() => {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const spotlight = document.createElement("div");
    spotlight.className = "spotlight";
    document.body.appendChild(spotlight);

    let frame = null;
    document.addEventListener("mousemove", (e) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            spotlight.style.setProperty("--mx", `${e.clientX}px`);
            spotlight.style.setProperty("--my", `${e.clientY}px`);
            spotlight.classList.add("on");
            frame = null;
        });
    });
    document.documentElement.addEventListener("mouseleave", () => spotlight.classList.remove("on"));
})();
