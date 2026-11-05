// ===================== ABERTURA =====================
document.body.classList.add("is-loading");
window.addEventListener("load", () => {
  setTimeout(() => {
    document.getElementById("loader").classList.add("is-done");
    document.body.classList.remove("is-loading");
  }, 1500);
});

// ===================== ANO NO RODAPÉ =====================
document.getElementById("year").textContent = new Date().getFullYear();

// ===================== MENU NO CELULAR =====================
const nav = document.getElementById("nav");
document.getElementById("navToggle").addEventListener("click", () => nav.classList.toggle("is-open"));
document.querySelectorAll(".nav__links a").forEach((a) =>
  a.addEventListener("click", () => nav.classList.remove("is-open"))
);

// ===================== APARECER AO ROLAR =====================
// Elementos vizinhos aparecem um pouco depois do outro
document.querySelectorAll(".cards, .certs__grid, .timeline, .hero__content").forEach((group) => {
  group.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", `${i * 0.1}s`));
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      if (entry.target.classList.contains("stats")) startCounters();
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ===================== CONTADORES =====================
let countersStarted = false;
function startCounters() {
  if (countersStarted) return;
  countersStarted = true;
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// ===================== PROJETOS QUE TROCAM AO ROLAR =====================
const projectsSection = document.querySelector(".projects");
const projects = [...document.querySelectorAll(".project")];
const mocks = [...document.querySelectorAll(".mock")];
const bar = document.getElementById("projectsBar");
projectsSection.style.setProperty("--count", projects.length);

let current = 0;
function updateProjects() {
  if (window.innerWidth <= 960) return; // no celular vira lista
  const rect = projectsSection.getBoundingClientRect();
  const total = projectsSection.offsetHeight - window.innerHeight;
  const progress = Math.min(Math.max(-rect.top / total, 0), 1);
  bar.style.width = `${progress * 100}%`;

  const index = Math.min(Math.floor(progress * projects.length), projects.length - 1);
  if (index === current) return;
  current = index;
  projects.forEach((p, i) => p.classList.toggle("is-active", i === index));
  mocks.forEach((m, i) => {
    m.classList.toggle("is-active", i === index);
    m.classList.toggle("is-prev", i < index);
  });
}

// ===================== TELAS QUE SE ALTERNAM NO MOCKUP =====================
document.querySelectorAll(".mock__slides").forEach((box) => {
  const imgs = [...box.querySelectorAll("img")];
  const label = box.closest(".mock").querySelector(".mock__label");
  let i = 0;
  const show = () => {
    imgs.forEach((img, k) => img.classList.toggle("is-on", k === i));
    if (label) label.textContent = imgs[i].dataset.label;
  };
  show();
  if (imgs.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => { i = (i + 1) % imgs.length; show(); }, 2800);
  }
});

// ===================== LINK ATIVO NO MENU =====================
const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav__links a")];
function updateActiveLink() {
  const y = window.innerHeight * 0.4;
  let active = null;
  sections.forEach((s) => {
    const r = s.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) active = s.id;
  });
  navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${active}`));
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateProjects();
    updateActiveLink();
    ticking = false;
  });
}, { passive: true });
window.addEventListener("resize", updateProjects);
updateProjects();

// ===================== BRILHOS NA TRAJETÓRIA =====================
const canvas = document.getElementById("sparkles");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let sparks = [];
let sparksVisible = false;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.offsetWidth * dpr;
  canvas.height = canvas.offsetHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const amount = Math.round((canvas.offsetWidth * canvas.offsetHeight) / 22000);
  sparks = Array.from({ length: amount }, () => ({
    x: Math.random() * canvas.offsetWidth,
    y: Math.random() * canvas.offsetHeight,
    r: Math.random() * 1.4 + 0.3,
    vy: -(Math.random() * 0.25 + 0.05),
    phase: Math.random() * Math.PI * 2,
  }));
}

function drawSparks(t) {
  if (!sparksVisible) return;
  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  ctx.clearRect(0, 0, w, h);
  sparks.forEach((s) => {
    s.y += s.vy;
    if (s.y < -5) s.y = h + 5;
    const alpha = 0.25 + 0.75 * Math.abs(Math.sin(t / 900 + s.phase));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha * 0.7})`;
    ctx.shadowColor = "#fff";
    ctx.shadowBlur = s.r * 6;
    ctx.fill();
  });
  requestAnimationFrame(drawSparks);
}

if (!reduceMotion) {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  new IntersectionObserver(([entry]) => {
    const was = sparksVisible;
    sparksVisible = entry.isIntersecting;
    if (sparksVisible && !was) requestAnimationFrame(drawSparks);
  }).observe(canvas);
}
