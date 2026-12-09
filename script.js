const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

const sectionLinks = [...document.querySelectorAll(".nav-links a")];
const sections = [...document.querySelectorAll("main section[id], main[id]")];

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    sectionLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  });
}, { rootMargin: "-40% 0px -55%", threshold: 0 });

sections.forEach((section) => observer.observe(section));

document.querySelector(".grain").insertAdjacentHTML("beforebegin", '<div class="scanline" aria-hidden="true"></div>');

const revealTargets = document.querySelectorAll(
  ".section-heading, .story-card, .skill-grid article, footer p, footer a"
);
revealTargets.forEach((target) => target.classList.add("reveal"));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (!entry.isIntersecting) return;
    entry.target.style.transitionDelay = `${Math.min(index * 80, 240)}ms`;
    entry.target.classList.add("visible");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.14 });

revealTargets.forEach((target) => revealObserver.observe(target));

const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (canHover) {
  const glow = document.createElement("div");
  const dot = document.createElement("div");
  glow.className = "cursor-glow";
  dot.className = "cursor-dot";
  document.body.append(glow, dot);

  let mouseX = 0;
  let mouseY = 0;
  let glowX = 0;
  let glowY = 0;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
    dot.style.opacity = "1";
    glow.style.opacity = "1";

    const hero = document.querySelector(".hero");
    const rect = hero.getBoundingClientRect();
    if (mouseY >= rect.top && mouseY <= rect.bottom) {
      const x = (mouseX / window.innerWidth - 0.5) * 2;
      const y = (mouseY / window.innerHeight - 0.5) * 2;
      hero.style.setProperty("--mx", `${x * 12}px`);
      hero.style.setProperty("--my", `${y * 8}px`);
      hero.style.setProperty("--figure-x", `${x * 18}px`);
      hero.style.setProperty("--figure-y", `${y * 10}px`);
    }
  });

  const animateCursor = () => {
    glowX += (mouseX - glowX) * 0.14;
    glowY += (mouseY - glowY) * 0.14;
    glow.style.left = `${glowX}px`;
    glow.style.top = `${glowY}px`;
    requestAnimationFrame(animateCursor);
  };
  animateCursor();

  document.querySelectorAll("a, button, .skill-grid article").forEach((target) => {
    target.addEventListener("mouseenter", () => document.body.classList.add("cursor-active"));
    target.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active"));
  });

  document.addEventListener("click", (event) => {
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    document.body.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
}

const particleCanvas = document.createElement("canvas");
particleCanvas.className = "particle-field";
particleCanvas.setAttribute("aria-hidden", "true");
document.querySelector(".hero").append(particleCanvas);

const ctx = particleCanvas.getContext("2d");
const particles = Array.from({ length: 24 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: Math.random() * 1.8 + 0.4,
  speed: Math.random() * 0.00035 + 0.00012,
  drift: (Math.random() - 0.5) * 0.00018,
  green: Math.random() > 0.72
}));

function drawParticles() {
  const rect = particleCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (particleCanvas.width !== rect.width * dpr || particleCanvas.height !== rect.height * dpr) {
    particleCanvas.width = rect.width * dpr;
    particleCanvas.height = rect.height * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  particles.forEach((particle) => {
    particle.y -= particle.speed;
    particle.x += particle.drift;
    if (particle.y < -0.05) particle.y = 1.05;
    if (particle.x < -0.05) particle.x = 1.05;
    if (particle.x > 1.05) particle.x = -0.05;

    ctx.beginPath();
    ctx.arc(particle.x * rect.width, particle.y * rect.height, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = particle.green ? "rgba(154,242,125,.8)" : "rgba(241,238,230,.55)";
    ctx.shadowColor = particle.green ? "#39c85a" : "#f1eee6";
    ctx.shadowBlur = 7;
    ctx.fill();
  });
  ctx.shadowBlur = 0;
  requestAnimationFrame(drawParticles);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  drawParticles();
} else {
  particleCanvas.remove();
}
