/* ═══════════════════════════════════════════
   MRK INNOVATIONS — ANIMATIONS
   GSAP + ScrollTrigger + Particles
═══════════════════════════════════════════ */

// ── Custom Cursor ──────────────────────────
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');

if (cursor && follower) {
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.transform = `translate(${mouseX - 5}px, ${mouseY - 5}px)`;
  });

  function animateFollower() {
    followerX += (mouseX - followerX - 18) * 0.12;
    followerY += (mouseY - followerY - 18) * 0.12;
    follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  document.querySelectorAll('a, button, .service-card, .industry-card, .why-item').forEach(el => {
    el.addEventListener('mouseenter', () => { follower.classList.add('hovering'); cursor.classList.add('hovering'); });
    el.addEventListener('mouseleave', () => { follower.classList.remove('hovering'); cursor.classList.remove('hovering'); });
  });
}

// ── Particles Canvas ──────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    const hero = canvas.parentElement;
    canvas.width = hero.offsetWidth || window.innerWidth;
    canvas.height = hero.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let mouseX = -9999, mouseY = -9999;
  const hoverRadius = 80;

  canvas.parentElement.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });
  canvas.parentElement.addEventListener('mouseleave', () => {
    mouseX = -9999; mouseY = -9999;
  });

  const particles = [];
  const count = window.innerWidth < 768 ? 59 : 104;
  const CONNECTION_DIST = 150;

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 3 + 1.5;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.speedY = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.pulse = Math.random() * Math.PI * 2;
    }
    update() {
      this.x += this.speedX; this.y += this.speedY;
      this.pulse += 0.02;
      this.opacity = (Math.sin(this.pulse) * 0.2 + 0.3);
      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    draw() {
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const isHovered = (dx * dx + dy * dy) < (hoverRadius * hoverRadius);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? `rgba(33, 241, 168, ${this.opacity + 0.3})` : `rgba(160, 160, 160, ${this.opacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < count; i++) particles.push(new Particle());

  function drawLines() {
    // Batch lines by style to minimize state changes
    const normalLines = [];
    const hoverLines = [];

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        if (dx > CONNECTION_DIST || dx < -CONNECTION_DIST) continue;
        const dy = particles[i].y - particles[j].y;
        if (dy > CONNECTION_DIST || dy < -CONNECTION_DIST) continue;
        const distSq = dx * dx + dy * dy;
        if (distSq > CONNECTION_DIST * CONNECTION_DIST) continue;

        const dist = Math.sqrt(distSq);
        const dI = Math.abs(particles[i].x - mouseX) < hoverRadius && Math.abs(particles[i].y - mouseY) < hoverRadius;
        const dJ = Math.abs(particles[j].x - mouseX) < hoverRadius && Math.abs(particles[j].y - mouseY) < hoverRadius;

        if (dI || dJ) {
          hoverLines.push(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
        } else {
          normalLines.push(particles[i].x, particles[i].y, particles[j].x, particles[j].y, 0.06 * (1 - dist / CONNECTION_DIST));
        }
      }
    }

    // Draw normal lines
    ctx.lineWidth = 0.4;
    for (let i = 0; i < normalLines.length; i += 5) {
      ctx.beginPath();
      ctx.moveTo(normalLines[i], normalLines[i + 1]);
      ctx.lineTo(normalLines[i + 2], normalLines[i + 3]);
      ctx.strokeStyle = `rgba(144, 238, 200, ${normalLines[i + 4]})`;
      ctx.stroke();
    }

    // Draw hover lines
    if (hoverLines.length) {
      ctx.strokeStyle = 'rgba(33, 241, 168, 0.4)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < hoverLines.length; i += 4) {
        ctx.beginPath();
        ctx.moveTo(hoverLines[i], hoverLines[i + 1]);
        ctx.lineTo(hoverLines[i + 2], hoverLines[i + 3]);
        ctx.stroke();
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animate);
  }
  animate();
}

// ── GSAP ScrollTrigger Animations ─────────
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // ── HERO ENTRANCE (immediate, no ScrollTrigger) ──
  const heroEls = document.querySelectorAll('.hero-badge, .hero-title .word, .hero-subtitle, .hero-ctas, .hero-stat, .scroll-indicator');
  if (heroEls.length) {
    gsap.set('.hero-badge', { opacity: 0, y: 30 });
    gsap.set('.hero-title .word', { opacity: 0, y: 50 });
    gsap.set('.hero-subtitle', { opacity: 0, y: 30 });
    gsap.set('.hero-ctas', { opacity: 0, y: 30 });
    gsap.set('.hero-stat', { opacity: 0, y: 20 });
    gsap.set('.scroll-indicator', { opacity: 0 });

    const tl = gsap.timeline({ delay: 0.4 });
    tl.to('.hero-badge', { opacity: 1, y: 0, duration: 1 })
      .to('.hero-title .word', { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, '-=0.5')
      .to('.hero-subtitle', { opacity: 1, y: 0, duration: 1 }, '-=0.6')
      .to('.hero-ctas', { opacity: 1, y: 0, duration: 0.9 }, '-=0.5')
      .to('.hero-stat', { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, '-=0.4')
      .to('.scroll-indicator', { opacity: 1, duration: 0.6 }, '-=0.2');
  }

  // ── SCROLL REVEAL (CSS transitions + IntersectionObserver) ──
  function scrollReveal(selector, vars) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    const dur = vars.duration || 1.2;
    els.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = `translate(${vars.x || 0}px, ${vars.y || 40}px) scale(${vars.scale || 1})`;
      el.style.transition = `opacity ${dur}s cubic-bezier(0.16,1,0.3,1), transform ${dur}s cubic-bezier(0.16,1,0.3,1)`;
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const idx = Array.from(els).indexOf(el);
          el.style.transitionDelay = ((vars.stagger || 0) * idx) + 's';
          el.style.opacity = '1';
          el.style.transform = 'translate(0,0) scale(1)';
          io.unobserve(el);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
    els.forEach(el => io.observe(el));
  }

  // ── HOME PAGE REVEALS ──
  scrollReveal('.service-card', { stagger: 0.1 });
  scrollReveal('.why-item', { x: -30, y: 0, stagger: 0.15 });
  scrollReveal('.process-step', { scale: 0.9, stagger: 0.12 });
  scrollReveal('.tech-pill', { scale: 0.85, y: 15, duration: 0.8, stagger: 0.04 });
  scrollReveal('.industry-card', { scale: 0.95, stagger: 0.08 });
  scrollReveal('.cta-inner > *', { stagger: 0.15 });
  scrollReveal('.section-label', { x: -20, y: 0 });

  // Display headings (not in hero)
  const headings = document.querySelectorAll('.display-lg, .display-md');
  headings.forEach(el => {
    if (el.closest('#hero')) return;
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 1.2s cubic-bezier(0.16,1,0.3,1), transform 1.2s cubic-bezier(0.16,1,0.3,1)';
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        obs.disconnect();
      }
    }, { threshold: 0.05 });
    obs.observe(el);
  });

  // Navbar scroll effect
  ScrollTrigger.create({
    start: 'top -80',
    onEnter: () => document.getElementById('navbar')?.classList.add('scrolled'),
    onLeaveBack: () => document.getElementById('navbar')?.classList.remove('scrolled'),
  });

  // Hero stats counter
  gsap.utils.toArray('.hero-stat-num').forEach(el => {
    const text = el.textContent;
    const num = parseInt(text);
    const suffix = text.replace(/[0-9]/g, '').trim();
    if (isNaN(num)) return;
    el.innerHTML = '0<span>' + suffix + '</span>';
    gsap.to({ val: 0 }, {
      val: num, duration: 2, ease: 'power2.out', delay: 1.5,
      onUpdate: function () {
        el.innerHTML = Math.round(this.targets()[0].val) + '<span>' + suffix + '</span>';
      },
      onComplete: function () {
        gsap.fromTo(el, { scale: 1.3 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
        gsap.fromTo(el, { color: '#21F1A8' }, { color: 'var(--white)', duration: 0.8, ease: 'power1.out' });
      }
    });
  });

  // Marquee pause on hover
  const marquee = document.querySelector('.marquee-track');
  if (marquee) {
    marquee.addEventListener('mouseenter', () => marquee.style.animationPlayState = 'paused');
    marquee.addEventListener('mouseleave', () => marquee.style.animationPlayState = 'running');
  }
}

// ── Navbar Mobile Menu ────────────────────
function initNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      if (mobileMenu.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }
}

// ── Init ─────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initGSAP();
  initNav();
});
