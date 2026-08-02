// ----- scroll reveal -----
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("shown");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll("[data-fade]").forEach((el) => observer.observe(el));

// ----- hero parallax -----
const heroImg = document.getElementById("hero-img");
const heroCopy = document.getElementById("hero-copy");
let ticking = false;

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const p = Math.min(1, window.scrollY / (window.innerHeight || 1));
    heroImg.style.transform = `translate3d(0, ${-p * 45}%, 0) scale(${1 + p * 0.08})`;
    heroCopy.style.transform = `translate3d(0, ${-p * 30}%, 0)`;
    heroCopy.style.opacity = String(Math.max(0, 1 - p * 1.4));
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ----- countdown -----
const TARGET = new Date("2027-02-14T12:00:00+02:00").getTime();
const countdownSection = document.getElementById("countdown-section");
const nums = document.querySelectorAll("[data-unit]");
let countdownTimer = null;

function tick() {
  const ms = Math.max(0, TARGET - Date.now());
  const values = {
    days: Math.floor(ms / 86400000),
    hours: Math.floor(ms / 3600000) % 24,
    minutes: Math.floor(ms / 60000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
  };
  nums.forEach((el) => {
    el.textContent = String(values[el.dataset.unit]).padStart(2, "0");
  });
}

function showCountdown() {
  if (countdownTimer) return;
  countdownSection.classList.remove("hidden");
  countdownSection.classList.add("reveal");
  tick();
  countdownTimer = setInterval(tick, 1000);
}

// ----- scratch card -----
const wrap = document.getElementById("scratch");
const canvas = document.getElementById("scratch-canvas");
const ctx = canvas.getContext("2d");
const dpr = Math.min(window.devicePixelRatio || 1, 2);
let drawing = false;
let moves = 0;
let revealed = false;

function paint() {
  const { width, height } = wrap.getBoundingClientRect();
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.globalCompositeOperation = "source-over";

  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, "#b99155");
  g.addColorStop(0.35, "#f0dcb0");
  g.addColorStop(0.55, "#c9a367");
  g.addColorStop(0.8, "#f6ead0");
  g.addColorStop(1, "#a9834b");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
  }

  ctx.font = "300 15px Jost, sans-serif";
  ctx.fillStyle = "rgba(60,42,20,0.8)";
  ctx.textAlign = "center";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "8px";
  ctx.fillText("SCRATCH HERE!", width / 2, height / 2);
}

paint();
window.addEventListener("resize", () => {
  if (!revealed) paint();
});

function scratch(clientX, clientY) {
  if (revealed) return;
  const rect = canvas.getBoundingClientRect();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(clientX - rect.left, clientY - rect.top, 26, 0, Math.PI * 2);
  ctx.fill();
}

function checkProgress() {
  if (revealed) return;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let clear = 0;
  let total = 0;
  for (let i = 3; i < data.length; i += 40) {
    total++;
    if (data[i] === 0) clear++;
  }
  if (total > 0 && clear / total >= 0.5) {
    revealed = true;
    canvas.style.opacity = "0";
    canvas.style.pointerEvents = "none";
    showCountdown();
  }
}

canvas.addEventListener("pointerdown", (e) => {
  drawing = true;
  canvas.setPointerCapture(e.pointerId);
  scratch(e.clientX, e.clientY);
});
canvas.addEventListener("pointermove", (e) => {
  if (!drawing) return;
  scratch(e.clientX, e.clientY);
  moves += 1;
  if (moves % 6 === 0) checkProgress();
});
canvas.addEventListener("pointerup", () => {
  drawing = false;
  checkProgress();
});
canvas.addEventListener("pointerleave", () => {
  drawing = false;
  checkProgress();
});
