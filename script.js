/* ===== AURA Apple-Style White & Black Liquid Glass Engine ===== */
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = matchMedia('(pointer: fine) and (hover: hover)').matches;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const pointer = {
  x: innerWidth * 0.5,
  y: innerHeight * 0.5,
  sx: innerWidth * 0.5,
  sy: innerHeight * 0.5,
  nx: 0.5,
  ny: 0.5,
  speed: 0,
  active: false,
};

/* ===== 1. Hero Liquid Wave Canvas (Subtle Black/Silver Waves on White) ===== */
const heroCanvas = document.getElementById('waves');
const hCtx = heroCanvas.getContext('2d', { alpha: true });
const miniCanvas = document.getElementById('miniWave');
const mCtx = miniCanvas.getContext('2d', { alpha: true });

let hW = 0, hH = 0, mW = 0, mH = 0, DPR = 1;
function resizeCanvases() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  hW = heroCanvas.width = Math.floor(innerWidth * DPR);
  hH = heroCanvas.height = Math.floor(heroCanvas.parentElement.offsetHeight * DPR);
  const mr = miniCanvas.getBoundingClientRect();
  mW = miniCanvas.width = Math.max(1, Math.floor(mr.width * DPR));
  mH = miniCanvas.height = Math.max(1, Math.floor(mr.height * DPR));
}
addEventListener('resize', resizeCanvases);
resizeCanvases();

const heroRibbons = [
  { stroke: 'rgba(0, 0, 0, 0.09)', fill: 'rgba(0, 0, 0, 0.025)', amp: 46, freq: 0.0014, speed: 0.55, y: 0.64 },
  { stroke: 'rgba(0, 0, 0, 0.14)', fill: 'rgba(0, 0, 0, 0.03)',  amp: 62, freq: 0.0011, speed: 0.38, y: 0.74 },
  { stroke: 'rgba(0, 0, 0, 0.07)', fill: 'rgba(0, 0, 0, 0.02)',  amp: 38, freq: 0.0018, speed: 0.70, y: 0.84 },
];

function drawHeroWaves(t) {
  hCtx.clearRect(0, 0, hW, hH);
  const step = Math.max(14, Math.floor(hW / 100));
  const mx = pointer.nx * hW;
  const pull = (pointer.ny - 0.5) * 42 * DPR;

  heroRibbons.forEach((r, i) => {
    const base = hH * r.y;
    const amp = r.amp * DPR;
    hCtx.beginPath();
    for (let x = 0; x <= hW + step; x += step) {
      const px = Math.min(x, hW);
      const dist = Math.abs(px - mx) / (hW * 0.35);
      const ripple = Math.exp(-dist * dist) * pull;
      const y = base
        + Math.sin(px * (r.freq / DPR) + t * r.speed + i * 1.4) * amp
        + Math.sin(px * (r.freq * 2.2 / DPR) - t * r.speed * 1.2) * amp * 0.3
        + ripple;
      x === 0 ? hCtx.moveTo(px, y) : hCtx.lineTo(px, y);
    }
    hCtx.strokeStyle = r.stroke;
    hCtx.lineWidth = 1.25 * DPR;
    hCtx.stroke();

    hCtx.lineTo(hW, hH);
    hCtx.lineTo(0, hH);
    hCtx.closePath();
    const grad = hCtx.createLinearGradient(0, base - amp, 0, hH);
    grad.addColorStop(0, r.fill);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    hCtx.fillStyle = grad;
    hCtx.fill();
  });
}

let miniEnergy = 0.25;
document.getElementById('wavePad').addEventListener('pointermove', () => {
  miniEnergy = 1;
});

function drawMiniWaves(t) {
  mCtx.clearRect(0, 0, mW, mH);
  miniEnergy = lerp(miniEnergy, 0.28, 0.03);
  const step = Math.max(6, Math.floor(mW / 80));

  for (let i = 0; i < 3; i++) {
    const base = mH * (0.42 + i * 0.12);
    const amp = (14 + i * 6) * DPR * miniEnergy;
    mCtx.beginPath();
    for (let x = 0; x <= mW + step; x += step) {
      const px = Math.min(x, mW);
      const env = Math.sin((px / mW) * Math.PI);
      const y = base + Math.sin(px * (0.015 / DPR) + t * (1.8 + i * 0.45) + i) * amp * env;
      x === 0 ? mCtx.moveTo(px, y) : mCtx.lineTo(px, y);
    }
    mCtx.strokeStyle = `rgba(0, 0, 0, ${0.18 + i * 0.14})`;
    mCtx.lineWidth = 1.4 * DPR;
    mCtx.stroke();
  }
}

/* ===== 2. Scroll-Illuminated Statement Words ===== */
const statementEl = document.getElementById('scrollWords');
const rawWords = statementEl.textContent.trim().split(/\s+/);
statementEl.innerHTML = rawWords.map((w) => `<span class="word">${w}</span>`).join(' ');
const wordNodes = Array.from(statementEl.querySelectorAll('.word'));

/* ===== 3. Finish Switcher (Synchronized Hero & Bento Tile) ===== */
const heroObject = document.getElementById('heroObject');
const heroFinishLabel = document.getElementById('heroFinishLabel');
const finishCard = document.getElementById('finishCard');
const tileFinishLabel = document.getElementById('tileFinishLabel');
const finishButtons = document.querySelectorAll('[data-set-finish]');

function setFinish(mode) {
  const isBlack = mode === 'black';
  heroObject.dataset.finish = mode;
  finishCard.dataset.finish = mode;
  heroFinishLabel.textContent = isBlack ? 'Obsidian Black' : 'Optical White';
  tileFinishLabel.textContent = isBlack ? 'OBSIDIAN BLACK GLASS' : 'CERAMIC WHITE GLASS';
  finishButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.setFinish === mode);
  });
}

finishButtons.forEach((btn) => {
  btn.addEventListener('click', () => setFinish(btn.dataset.setFinish));
});

/* ===== 4. Spring Physics: Cursor, Tilt, Magnetic Pills, Spring Orb ===== */
const cursorRing = document.getElementById('cursorRing');
const cursorDot = document.getElementById('cursorDot');

const tiltItems = Array.from(document.querySelectorAll('.tilt')).map((el) => ({
  el,
  max: parseFloat(el.dataset.tilt) || 8,
  tx: 0, ty: 0, tz: 0,
  cx: 0, cy: 0, cz: 0,
  hover: false,
}));

const magnetItems = Array.from(document.querySelectorAll('.magnetic')).map((el) => ({
  el,
  tx: 0, ty: 0,
  cx: 0, cy: 0,
}));

const springPad = document.getElementById('springPad');
const springOrb = document.getElementById('springOrb');
const orb = { tx: 0, ty: 0, cx: 0, cy: 0, vx: 0, vy: 0 };

if (hasFinePointer && !prefersReduced) {
  addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = e.clientX / innerWidth;
    pointer.ny = e.clientY / innerHeight;
    if (!pointer.active) {
      pointer.sx = e.clientX;
      pointer.sy = e.clientY;
      pointer.active = true;
      cursorRing.style.opacity = '1';
      cursorDot.style.opacity = '1';
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    pointer.active = false;
    cursorRing.style.opacity = '0';
    cursorDot.style.opacity = '0';
  });

  document.querySelectorAll('a, button, input, .bento-tile, .glass-card').forEach((el) => {
    el.addEventListener('pointerenter', () => cursorRing.classList.add('active'));
    el.addEventListener('pointerleave', () => cursorRing.classList.remove('active'));
  });

  document.querySelectorAll('.glass-panel, .glass-dark, .tile-black').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      el.style.setProperty('--glare-op', '1');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--glare-op', '0');
    });
  });

  tiltItems.forEach((item) => {
    item.el.addEventListener('pointermove', (e) => {
      const r = item.el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      item.tx = -py * item.max;
      item.ty = px * item.max;
      item.tz = -6;
      item.hover = true;
    });
    item.el.addEventListener('pointerleave', () => {
      item.tx = 0; item.ty = 0; item.tz = 0;
      item.hover = false;
    });
  });

  magnetItems.forEach((item) => {
    item.el.addEventListener('pointermove', (e) => {
      const r = item.el.getBoundingClientRect();
      item.tx = (e.clientX - (r.left + r.width * 0.5)) * 0.22;
      item.ty = (e.clientY - (r.top + r.height * 0.5)) * 0.26;
    });
    item.el.addEventListener('pointerleave', () => {
      item.tx = 0; item.ty = 0;
    });
  });

  springPad.addEventListener('pointermove', (e) => {
    const r = springOrb.parentElement.getBoundingClientRect();
    orb.tx = clamp((e.clientX - (r.left + r.width * 0.5)) * 0.48, -95, 95);
    orb.ty = clamp((e.clientY - (r.top + r.height * 0.5)) * 0.48, -44, 44);
  });
  springPad.addEventListener('pointerleave', () => {
    orb.tx = 0;
    orb.ty = 0;
  });
}

/* ===== 5. Adaptive Light/Dark Navbar & Active Nav Pill ===== */
const navbar = document.getElementById('navbar');
const scrollFill = document.getElementById('scrollFill');
const navLinks = document.getElementById('navLinks');
const navPill = document.getElementById('navPill');
const navAnchors = Array.from(navLinks.querySelectorAll('a[data-section]'));
const darkSections = Array.from(document.querySelectorAll('[data-dark-section]'));
const sectionTargets = navAnchors
  .map((a) => ({ anchor: a, section: document.getElementById(a.dataset.section) }))
  .filter((x) => x.section);

function moveNavPill(anchor) {
  if (!anchor) {
    navPill.style.opacity = '0';
    return;
  }
  const r = anchor.getBoundingClientRect();
  const pr = navLinks.getBoundingClientRect();
  navPill.style.width = `${r.width}px`;
  navPill.style.transform = `translateX(${r.left - pr.left}px)`;
  navPill.style.opacity = '1';
}

navAnchors.forEach((a) => a.addEventListener('pointerenter', () => moveNavPill(a)));
navLinks.addEventListener('pointerleave', () => moveNavPill(navLinks.querySelector('a.is-active')));

let targetScroll = window.scrollY;
let smoothScroll = window.scrollY;
addEventListener('scroll', () => { targetScroll = window.scrollY; }, { passive: true });

/* ===== 6. Unified 60fps Animation Frame Loop ===== */
function tick(now) {
  const t = now * 0.001;
  smoothScroll = lerp(smoothScroll, targetScroll, 0.12);

  // Scroll progress bar
  const maxScroll = Math.max(1, document.body.scrollHeight - innerHeight);
  const progress = clamp(smoothScroll / maxScroll, 0, 1);
  scrollFill.style.width = `${(progress * 100).toFixed(2)}%`;

  // Adaptive navbar light/dark switch when over black sections
  navbar.classList.toggle('scrolled', window.scrollY > 28);
  const navProbe = 44;
  const overDark = darkSections.some((sec) => {
    const r = sec.getBoundingClientRect();
    return r.top <= navProbe && r.bottom >= navProbe;
  });
  navbar.classList.toggle('on-dark', overDark);
  document.body.classList.toggle('in-dark', overDark);

  // Active nav pill
  const probeY = window.scrollY + innerHeight * 0.35;
  let activeAnchor = null;
  sectionTargets.forEach(({ anchor, section }) => {
    const top = section.offsetTop;
    const isCurrent = probeY >= top && probeY < top + section.offsetHeight;
    anchor.classList.toggle('is-active', isCurrent);
    if (isCurrent) activeAnchor = anchor;
  });
  if (!navLinks.matches(':hover')) moveNavPill(activeAnchor);

  // Scroll-illuminated statement words
  const sr = statementEl.getBoundingClientRect();
  const wordProgress = clamp((innerHeight * 0.82 - sr.top) / (sr.height + innerHeight * 0.35), 0, 1);
  const litCount = Math.floor(wordProgress * (wordNodes.length + 1));
  wordNodes.forEach((node, idx) => node.classList.toggle('lit', idx < litCount));

  // Scroll scale on hero centerpiece
  const heroScale = 1 + clamp(smoothScroll / 900, 0, 1) * 0.08;
  const heroObj = tiltItems[0];
  if (heroObj) {
    heroObj.scale = heroScale;
  }

  // Spring cursor
  if (hasFinePointer && pointer.active) {
    const prevX = pointer.sx, prevY = pointer.sy;
    pointer.sx = lerp(pointer.sx, pointer.x, 0.2);
    pointer.sy = lerp(pointer.sy, pointer.y, 0.2);
    const dx = pointer.sx - prevX, dy = pointer.sy - prevY;
    const speed = Math.min(Math.hypot(dx, dy), 22);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const stretch = 1 + speed * 0.014;
    const squash = 1 / Math.sqrt(stretch);
    cursorRing.style.transform =
      `translate3d(${pointer.sx}px, ${pointer.sy}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${stretch.toFixed(3)}, ${squash.toFixed(3)})`;
    cursorDot.style.transform =
      `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
  }

  // Spring 3D card & sculpture tilt
  tiltItems.forEach((item) => {
    const ease = item.hover ? 0.16 : 0.09;
    item.cx = lerp(item.cx, item.tx, ease);
    item.cy = lerp(item.cy, item.ty, ease);
    item.cz = lerp(item.cz, item.tz, ease);
    const sc = item.scale || 1;
    if (Math.abs(item.cx) > 0.01 || Math.abs(item.cy) > 0.01 || Math.abs(item.cz) > 0.01 || sc !== 1) {
      item.el.style.transform =
        `perspective(1000px) rotateX(${item.cx.toFixed(2)}deg) rotateY(${item.cy.toFixed(2)}deg) translate3d(0, ${item.cz.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
    } else if (item.el.style.transform) {
      item.el.style.transform = '';
    }
  });

  // Spring magnetic controls
  magnetItems.forEach((item) => {
    item.cx = lerp(item.cx, item.tx, 0.18);
    item.cy = lerp(item.cy, item.ty, 0.18);
    if (Math.abs(item.cx) > 0.05 || Math.abs(item.cy) > 0.05) {
      item.el.style.transform = `translate3d(${item.cx.toFixed(2)}px, ${item.cy.toFixed(2)}px, 0)`;
    } else if (item.el.style.transform) {
      item.el.style.transform = '';
    }
  });

  // Elastic spring physics for Bento orb
  const stiffness = 0.12, damping = 0.78;
  orb.vx = (orb.vx + (orb.tx - orb.cx) * stiffness) * damping;
  orb.vy = (orb.vy + (orb.ty - orb.cy) * stiffness) * damping;
  orb.cx += orb.vx;
  orb.cy += orb.vy;
  springOrb.style.transform = `translate3d(${orb.cx.toFixed(2)}px, ${orb.cy.toFixed(2)}px, 0)`;

  drawHeroWaves(t);
  drawMiniWaves(t);
  requestAnimationFrame(tick);
}

if (prefersReduced) {
  drawHeroWaves(0);
  drawMiniWaves(0);
} else {
  requestAnimationFrame(tick);
}

/* ===== 7. Intersection Reveals & Metric Count-up ===== */
const reveals = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    en.target.querySelectorAll('[data-count]').forEach(animateCount);
    setTimeout(() => { en.target.style.transitionDelay = ''; }, 1000);
    io.unobserve(en.target);
  });
}, { threshold: 0.14 });

reveals.forEach((el, idx) => {
  if (el.classList.contains('glass-card') || el.classList.contains('bento-tile')) {
    el.style.transitionDelay = `${(idx % 4) * 70}ms`;
  }
  io.observe(el);
});

function animateCount(el) {
  const target = +el.dataset.count;
  const suffix = el.dataset.suffix || '';
  if (prefersReduced) {
    el.textContent = target.toLocaleString() + suffix;
    return;
  }
  const start = performance.now();
  const dur = 1400;
  (function step(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.round(target * eased).toLocaleString() + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

/* ===== 8. Reserve Form ===== */
document.getElementById('reserveForm').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('reserveMsg').textContent = '✓ You are on the Series I reservation list.';
  e.target.reset();
});
