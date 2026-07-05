/* ═══════════════════════════════════════════════════════════
   Portfolio interactions
   1. Three.js hero — mouse-reactive particle field + floating
      wireframe geometry with scroll parallax
   2. Typing effect for hero roles
   3. Reveal-on-scroll (IntersectionObserver)
   4. 3D tilt on cards
   5. Animated stat counters
   6. Nav behavior (blur, hide-on-scroll-down, mobile menu)
   7. Cursor glow
   ═══════════════════════════════════════════════════════════ */

"use strict";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 1. Three.js hero scene ─────────────────────────────── */
(function initHeroScene() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) {
    return; // WebGL unavailable — the CSS gradient background remains
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a14, 0.035);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 9;

  // Particle field — two layers with different colors and depths
  function makeParticles(count, color, size, spread) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * spread;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    return new THREE.Points(geo, mat);
  }

  const particlesA = makeParticles(1400, 0x6366f1, 0.045, 26); // indigo
  const particlesB = makeParticles(900, 0x22d3ee, 0.035, 22);  // cyan
  const particlesC = makeParticles(400, 0xc084fc, 0.055, 30);  // violet
  scene.add(particlesA, particlesB, particlesC);

  // Floating wireframe shapes
  function makeWireframe(geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.22 })
    );
    mesh.position.set(x, y, z);
    return mesh;
  }

  const shapes = [
    makeWireframe(new THREE.IcosahedronGeometry(1.6, 0), 0x22d3ee, 4.4, 1.4, -2),
    makeWireframe(new THREE.TorusKnotGeometry(0.85, 0.26, 96, 12), 0x6366f1, -4.6, -1.4, -3),
    makeWireframe(new THREE.OctahedronGeometry(1.05, 0), 0xc084fc, 3.4, -2.4, -1),
    makeWireframe(new THREE.DodecahedronGeometry(0.75, 0), 0x22d3ee, -3.6, 2.3, -2.5),
  ];
  shapes.forEach((s) => scene.add(s));

  // Mouse parallax (lerped for smoothness)
  const mouse = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  window.addEventListener("mousemove", (e) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  let heroVisible = true;

  // Pause rendering when the hero is scrolled out of view
  new IntersectionObserver(
    (entries) => { heroVisible = entries[0].isIntersecting; },
    { threshold: 0 }
  ).observe(canvas);

  function animate() {
    requestAnimationFrame(animate);
    if (!heroVisible) return;

    const t = clock.getElapsedTime();
    mouse.x += (target.x - mouse.x) * 0.04;
    mouse.y += (target.y - mouse.y) * 0.04;

    particlesA.rotation.y = t * 0.03 + mouse.x * 0.25;
    particlesA.rotation.x = mouse.y * 0.15;
    particlesB.rotation.y = -t * 0.045 + mouse.x * 0.35;
    particlesB.rotation.x = -mouse.y * 0.2;
    particlesC.rotation.y = t * 0.02 + mouse.x * 0.15;

    shapes.forEach((s, i) => {
      s.rotation.x = t * (0.12 + i * 0.03);
      s.rotation.y = t * (0.16 - i * 0.02);
      s.position.y += Math.sin(t * 0.8 + i * 1.7) * 0.0015;
    });

    // Gentle scroll parallax
    camera.position.y = -window.scrollY * 0.002;
    camera.position.x = mouse.x * 0.3;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  if (prefersReducedMotion) {
    renderer.render(scene, camera); // single static frame
  } else {
    animate();
  }
})();

/* ── 2. Typing effect ───────────────────────────────────── */
(function initTyping() {
  const el = document.getElementById("typed");
  if (!el) return;

  /* ═══ EDIT ME: the rotating roles under your name ═══ */
  const roles = [
    "Software Developer",
    "Full-Stack Engineer",
    "Problem Solver",
    "Clean Code Advocate",
  ];

  if (prefersReducedMotion) {
    el.textContent = roles[0];
    return;
  }

  let roleIdx = 0, charIdx = 0, deleting = false;

  function tick() {
    const word = roles[roleIdx];
    charIdx += deleting ? -1 : 1;
    el.textContent = word.slice(0, charIdx);

    let delay = deleting ? 45 : 95;
    if (!deleting && charIdx === word.length) {
      delay = 2000;
      deleting = true;
    } else if (deleting && charIdx === 0) {
      deleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1200);
})();

/* ── 3. Reveal on scroll ────────────────────────────────── */
(function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => observer.observe(el));
})();

/* ── 4. 3D tilt on cards ────────────────────────────────── */
(function initTilt() {
  if (prefersReducedMotion || window.matchMedia("(hover: none)").matches) return;
  const MAX_TILT = 7; // degrees

  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform =
        `perspective(800px) rotateY(${px * MAX_TILT}deg) rotateX(${-py * MAX_TILT}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(800px) rotateY(0) rotateX(0) translateY(0)";
    });
  });
})();

/* ── 5. Animated stat counters ──────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll(".stat-number");
  if (!counters.length) return;

  function animateCount(el) {
    const targetVal = parseInt(el.dataset.count, 10) || 0;
    if (prefersReducedMotion) { el.textContent = targetVal; return; }
    const duration = 1400;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(targetVal * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => observer.observe(el));
})();

/* ── 6. Nav behavior ────────────────────────────────────── */
(function initNav() {
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  let lastY = window.scrollY;

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    // Hide nav when scrolling down, show when scrolling up
    if (y > 300 && y > lastY && !links.classList.contains("open")) {
      nav.classList.add("hidden");
    } else {
      nav.classList.remove("hidden");
    }
    lastY = y;
  }, { passive: true });

  toggle.addEventListener("click", () => {
    toggle.classList.toggle("open");
    links.classList.toggle("open");
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      toggle.classList.remove("open");
      links.classList.remove("open");
    })
  );

  // Highlight the nav link of the section in view
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) =>
            l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`)
          );
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));
})();

/* ── 7. Cursor glow ─────────────────────────────────────── */
(function initCursorGlow() {
  const glow = document.getElementById("cursor-glow");
  if (!glow || window.matchMedia("(hover: none)").matches) return;
  window.addEventListener("mousemove", (e) => {
    glow.style.opacity = "1";
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  }, { passive: true });
})();
