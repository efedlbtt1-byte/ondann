"use strict";

const screens = [...document.querySelectorAll(".screen")];
const progressFill = document.querySelector(".progress-fill");
const floatingLayer = document.querySelector(".floating-layer");
const pauseToast = document.querySelector(".pause-toast");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sparkleWords = ["Masal"];

let currentStep = 1;
let toastTimer;
let lastSparkleTime = 0;

// Ekranlar arasında yumuşak bir geçiş yapıp ilerleme çubuğunu günceller.
function showScreen(screenId, step = currentStep) {
    const currentScreen = document.querySelector(".screen.active");
    const nextScreen = document.getElementById(screenId);

    if (!nextScreen || nextScreen === currentScreen) {
        return;
    }

    currentStep = step;
    currentScreen?.classList.add("leaving");

    window.setTimeout(() => {
        currentScreen?.classList.remove("active", "leaving");
        currentScreen?.setAttribute("aria-hidden", "true");
        nextScreen.classList.add("active");
        nextScreen.setAttribute("aria-hidden", "false");
        progressFill.style.width = `${Math.min(step, 5) * 20}%`;
    }, currentScreen ? 220 : 0);
}

// Fareyle dolaşırken ara sıra, dokunmatik ekranda dokununca romantik bir sözcük belirir.
function createSparkle(x, y, text = sparkleWords[Math.floor(Math.random() * sparkleWords.length)]) {
    const sparkle = document.createElement("span");
    sparkle.className = `floating-word${text === "♡" ? " heart-word" : ""}`;
    sparkle.textContent = text;
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    floatingLayer.append(sparkle);

    window.setTimeout(() => sparkle.remove(), 2300);
}

document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion) {
        return;
    }

    const now = performance.now();
    if (now - lastSparkleTime > 1050 && Math.random() > 0.48) {
        createSparkle(event.clientX, event.clientY);
        lastSparkleTime = now;
    }
});

document.addEventListener("pointerdown", (event) => {
    if (reducedMotion) {
        return;
    }
    createSparkle(event.clientX, event.clientY, "Masal");
});

document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => {
        const destination = button.dataset.next;

        if (destination === "pause") {
            pauseToast.classList.add("visible");
            window.clearTimeout(toastTimer);
            toastTimer = window.setTimeout(() => pauseToast.classList.remove("visible"), 3000);
            return;
        }

        showScreen(`screen-${destination}`, Number(destination));
    });
});

function createConfetti() {
    const colors = ["#ffc4e5", "#d9b5ff", "#f5d7ff", "#ff9fce", "#b99bff"];

    for (let index = 0; index < 95; index += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = `${Math.random() * 100}vw`;
        piece.style.backgroundColor = colors[index % colors.length];
        piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
        piece.style.setProperty("--duration", `${3 + Math.random() * 3}s`);
        piece.style.setProperty("--drift", `${Math.random() * 220 - 110}px`);
        document.body.append(piece);
        window.setTimeout(() => piece.remove(), 6500);
    }

    // Final cevapta kalpler de ekrana doğru yükselir.
    for (let index = 0; index < 18; index += 1) {
        window.setTimeout(() => {
            createSparkle(Math.random() * window.innerWidth, window.innerHeight * (0.45 + Math.random() * 0.4), "♡");
        }, index * 110);
    }
}

document.querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
        const isPositive = button.dataset.answer === "yes";
        const responseTitle = document.getElementById("response-title");
        const responseCopy = document.getElementById("response-copy");
        const responseSymbol = document.querySelector(".response-symbol");

        if (isPositive) {
            responseTitle.textContent = "Belki de güzel bir şeyin başlangıcıdır. ❤️";
            responseCopy.textContent = "Bu cevabın yüzümde kocaman bir gülümseme bıraktı. Her şeyi acele etmeden, birlikte keşfedebiliriz.";
            responseSymbol.textContent = "♥";
            createConfetti();
        } else {
            responseTitle.textContent = "Dürüstlüğün için teşekkür ederim.";
            responseCopy.textContent = "Hiçbir şey değişmek zorunda değil. Seninle olan arkadaşlığımız benim için hâlâ çok değerli. ❤️";
            responseSymbol.textContent = "♡";
        }

        showScreen("screen-response", 5);
    });
});

document.getElementById("restart-button").addEventListener("click", () => {
    document.querySelectorAll(".confetti-piece").forEach((piece) => piece.remove());
    showScreen("screen-1", 1);
});

// Hafif yıldız alanı; cihazın hareket azaltma tercihine saygı duyar.
const canvas = document.getElementById("starfield");
const context = canvas.getContext("2d");
let stars = [];
let animationFrame;

function resizeStarfield() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * pixelRatio);
    canvas.height = Math.floor(window.innerHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    stars = Array.from({ length: Math.min(125, Math.floor(window.innerWidth / 8)) }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 1.15 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.003
    }));
}

function drawStars() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stars.forEach((star) => {
        star.phase += star.speed;
        const opacity = 0.23 + (Math.sin(star.phase) + 1) * 0.27;
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(238, 219, 255, ${opacity})`;
        context.fill();
    });

    if (!reducedMotion) {
        animationFrame = window.requestAnimationFrame(drawStars);
    }
}

resizeStarfield();
drawStars();
window.addEventListener("resize", () => {
    window.cancelAnimationFrame(animationFrame);
    resizeStarfield();
    drawStars();
});
