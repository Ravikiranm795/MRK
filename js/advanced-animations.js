/* ═══════════════════════════════════════════
   MRK INNOVATIONS — ADVANCED GSAP ANIMATIONS
   Cursor Tilt · Text Scramble · Directional Header
   Swipe Slider · Flip Cards · Card Tilt
═══════════════════════════════════════════ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof gsap === 'undefined') return;

    const path = window.location.pathname.split('/').pop() || 'index.html';

    // ── UTILITY: CSS-transition-based reveal (no GSAP overhead per element) ──
    function ioReveal(selector, animVars) {
      const els = document.querySelectorAll(selector);
      if (!els.length) return;

      const dur = animVars.duration || 1.2;
      const x = animVars.x || 0;
      const y = animVars.y || 40;
      const sc = animVars.scale || 1;

      els.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
        el.style.transition = `opacity ${dur}s cubic-bezier(0.16,1,0.3,1), transform ${dur}s cubic-bezier(0.16,1,0.3,1)`;
      });

      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const idx = Array.from(els).indexOf(el);
            const delay = (animVars.stagger || 0) * idx;
            el.style.transitionDelay = delay + 's';
            el.style.opacity = '1';
            el.style.transform = 'translate(0,0) scale(1)';
            observer.unobserve(el);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

      els.forEach(el => observer.observe(el));
    }

    // ── UTILITY: Text Scramble ──
    function scramble(el, finalText, duration) {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*';
      let p = { val: 0 };
      gsap.to(p, {
        val: 1, duration: duration || 1.8, ease: 'power1.inOut',
        onUpdate() {
          let r = '';
          for (let i = 0; i < finalText.length; i++) {
            if (finalText[i] === ' ') { r += ' '; continue; }
            r += i < finalText.length * p.val ? finalText[i] : chars[Math.floor(Math.random() * chars.length)];
          }
          el.textContent = r;
        }
      });
    }

    function initHeadingScramble() {
      document.querySelectorAll('.display-lg .text-emerald, .display-xl .text-emerald').forEach(el => {
        const text = el.textContent;
        const obs = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting) {
            scramble(el, text, 1.8);
            obs.disconnect();
          }
        }, { threshold: 0.1 });
        obs.observe(el);
      });
    }

    // ── GLOBAL: Directionally-aware header ──
    (function () {
      const navbar = document.getElementById('navbar');
      if (!navbar) return;
      let lastY = 0, hidden = false;
      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (y > 120) {
          if (y > lastY + 8 && !hidden) {
            hidden = true;
            navbar.style.transform = 'translateY(-100%)';
          } else if (y < lastY - 8 && hidden) {
            hidden = false;
            navbar.style.transform = 'translateY(0)';
          }
        } else if (hidden) {
          hidden = false;
          navbar.style.transform = 'translateY(0)';
        }
        lastY = y;
      }, { passive: true });
    })();

    // ── GLOBAL: Magnetic buttons ──
    document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.2;
        const y = (e.clientY - r.top - r.height / 2) * 0.2;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // ── GLOBAL: Card tilt on hover ──
    document.querySelectorAll('.value-card, .info-card, .mv-card, .about-stat').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // ── HOME PAGE ─────────────────────────────
    if (path === 'index.html' || path === '') {

      // Cursor-driven perspective tilt on hero
      const tiltEl = document.querySelector('[data-tilt]');
      if (tiltEl) {
        const parent = tiltEl.closest('section');
        if (parent) {
          parent.addEventListener('mousemove', e => {
            const r = parent.getBoundingClientRect();
            const rx = ((e.clientX - r.left) / r.width - 0.5) * 6;
            const ry = -((e.clientY - r.top) / r.height - 0.5) * 4;
            tiltEl.style.transform = `perspective(1000px) rotateY(${rx}deg) rotateX(${ry}deg)`;
          });
          parent.addEventListener('mouseleave', () => {
            tiltEl.style.transform = '';
          });
        }
      }

      // Parallax on hero elements
      if (typeof ScrollTrigger !== 'undefined') {
        const hero = document.querySelector('#hero');
        if (hero) {
          const glow = hero.querySelector('.hero-glow');
          const grid = hero.querySelector('.hero-grid-lines');
          if (glow) gsap.to(glow, { scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }, y: -150, opacity: 0 });
          if (grid) gsap.to(grid, { scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }, y: 80, opacity: 0.3 });
        }
      }

      // Hero text scramble
      const heroWords = document.querySelectorAll('#hero .hero-title .word');
      if (heroWords.length) {
        heroWords.forEach((word, i) => {
          const text = word.textContent;
          word.textContent = '';
          setTimeout(() => scramble(word, text, 1), 1000 + i * 180);
        });
      }
    }

    // ── ABOUT PAGE ────────────────────────────
    if (path === 'about.html') {
      document.querySelectorAll('.founder-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
          card.style.transform = 'perspective(800px) rotateY(4deg) rotateX(-2deg) scale(1.03)';
          card.style.boxShadow = '0 20px 40px rgba(33,241,168,0.12)';
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
          card.style.boxShadow = '';
        });
      });

      initHeadingScramble();
      ioReveal('.story-quote', { x: -40, y: 0 });
      ioReveal('.story-body', { x: 40, y: 0 });
      ioReveal('.mv-card', { stagger: 0.12 });
      ioReveal('.founder-card', { scale: 0.95, stagger: 0.08 });
      ioReveal('.value-card', { stagger: 0.08 });
      ioReveal('.about-stat', { scale: 0.9, stagger: 0.08 });
    }

    // ── SERVICES PAGE — full-screen panel loop ────────────────────────
    if (path === 'services.html') {
      const track  = document.getElementById('service-panels-track');
      const outer  = document.getElementById('service-panels-outer');
      const panels = document.querySelectorAll('.sp');
      const dots   = document.querySelectorAll('.sp-dot');

      if (track && outer && panels.length && typeof ScrollTrigger !== 'undefined') {
        const panelCount = panels.length;
        let current = 0;

        function setDot(idx) {
          dots.forEach((d, i) => d.classList.toggle('active', i === idx));
          current = idx;
        }

        function animateIn(panel) {
          const left  = panel.querySelector('.sp-left');
          const right = panel.querySelector('.sp-right');
          if (left)  gsap.fromTo(left,  { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' });
          if (right) gsap.fromTo(right, { opacity: 0, x:  60 }, { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out', delay: 0.08 });
        }

        // Pin outer, scrub track horizontally — end uses innerWidth (horizontal travel)
        const tween = gsap.to(track, {
          x: () => -(panelCount - 1) * window.innerWidth,
          ease: 'none',
          scrollTrigger: {
            trigger: outer,
            start: 'top top',
            end: () => '+=' + (panelCount - 1) * window.innerWidth,
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: 1 / (panelCount - 1),
              duration: { min: 0.3, max: 0.6 },
              ease: 'power2.inOut',
            },
            onUpdate(self) {
              const idx = Math.round(self.progress * (panelCount - 1));
              if (idx !== current) { setDot(idx); animateIn(panels[idx]); }
            },
          },
        });

        const st = tween.scrollTrigger;

        // Dot click — jump to that panel using ScrollTrigger scroll coordinates
        dots.forEach((dot, i) => {
          dot.addEventListener('click', () => {
            if (!st) return;
            const target = st.start + (i / (panelCount - 1)) * (st.end - st.start);
            window.scrollTo({ top: target, behavior: 'smooth' });
          });
        });

        animateIn(panels[0]);
      }

      ioReveal('.process-step', { scale: 0.9, stagger: 0.08 });
      initHeadingScramble();
    }

    // ── CONTACT PAGE ──────────────────────────
    if (path === 'contact.html') {
      ioReveal('.faq-item', { stagger: 0.08 });
      ioReveal('.contact-info-col .glass-card', { x: 30, y: 0, stagger: 0.1 });

      const form = document.getElementById('contact-form');
      if (form) {
        form.style.opacity = '0';
        form.style.transform = 'translateX(-40px)';
        form.style.transition = 'opacity 1.2s cubic-bezier(0.16,1,0.3,1), transform 1.2s cubic-bezier(0.16,1,0.3,1)';
        const obs = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting) {
            form.style.opacity = '1';
            form.style.transform = 'translateX(0)';
            obs.disconnect();
          }
        }, { threshold: 0.1 });
        obs.observe(form);
      }

      initHeadingScramble();
    }

    // ── PORTFOLIO PAGE ────────────────────────
    if (path === 'portfolio.html') {
      initHeadingScramble();
      ioReveal('.portfolio-card', { scale: 0.95, stagger: 0.06 });

      document.querySelectorAll('.portfolio-card').forEach(card => {
        // Inject cursor-shine overlay
        const shine = document.createElement('div');
        shine.className = 'portfolio-tilt-shine';
        shine.setAttribute('aria-hidden', 'true');
        card.appendChild(shine);

        // GSAP perspective — quickTo for 60fps mousemove
        gsap.set(card, { transformPerspective: 900 });
        const MAX = 12;
        const rotX = gsap.quickTo(card, 'rotateX', { duration: 0.45, ease: 'power3.out' });
        const rotY = gsap.quickTo(card, 'rotateY', { duration: 0.45, ease: 'power3.out' });

        card.addEventListener('mousemove', e => {
          const r   = card.getBoundingClientRect();
          const xPct = (e.clientX - r.left) / r.width;
          const yPct = (e.clientY - r.top)  / r.height;
          rotY((xPct - 0.5) * MAX * 2);
          rotX(-(yPct - 0.5) * MAX * 2);
          // Radial highlight tracks the cursor exactly
          shine.style.background =
            `radial-gradient(circle at ${xPct * 100}% ${yPct * 100}%, rgba(255,255,255,0.09) 0%, transparent 60%)`;
        });

        card.addEventListener('mouseenter', () => {
          gsap.to(card,  { y: -8, duration: 0.4, ease: 'power3.out' });
          gsap.to(shine, { opacity: 1, duration: 0.3 });
        });

        card.addEventListener('mouseleave', () => {
          // quickTo snaps the rotation; the to() spring bounces it home
          rotX(0); rotY(0);
          gsap.to(card,  { y: 0, rotateX: 0, rotateY: 0, duration: 1.4, ease: 'elastic.out(1, 0.4)' });
          gsap.to(shine, { opacity: 0, duration: 0.5 });
        });
      });
    }

    // ── PAGE HERO ENTRANCE (about, services, contact) ──
    if (path !== 'index.html' && path !== '') {
      const badge = document.querySelector('.page-hero-badge');
      const title = document.querySelector('.page-hero-title');
      const sub = document.querySelector('.page-hero-subtitle');
      [badge, title, sub].forEach((el, i) => {
        if (!el) return;
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 1s ease, transform 1s ease';
        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, 400 + i * 200);
      });
    }

  });
})();


/* ═══════════════════════════════════════════
   FOUNDERS CAROUSEL — mobile one-at-a-time
   Activates below 640px; degrades to grid above.
═══════════════════════════════════════════ */
(function () {
  function initFoundersCarousel() {
    const track = document.querySelector('.founders-track');
    if (!track) return;

    const grid  = track.querySelector('.founders-grid');
    const dots  = Array.from(document.querySelectorAll('.founder-dot'));
    const total = dots.length;
    let current = 0;
    let startX  = 0;
    let active  = false;

    const mq = window.matchMedia('(max-width: 640px)');

    function activate(on) {
      active = on;
      if (!on) {
        grid.style.transform = '';
        dots.forEach(d => d.classList.toggle('active', false));
        dots[0].classList.add('active');
      } else {
        goTo(current);
      }
    }

    function goTo(idx) {
      current = ((idx % total) + total) % total;
      grid.style.transform = 'translateX(-' + current * 100 + '%)';
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === current);
        d.setAttribute('aria-selected', i === current ? 'true' : 'false');
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { if (active) goTo(i); });
    });

    /* Touch / pointer swipe */
    grid.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    grid.addEventListener('touchend', function (e) {
      if (!active) return;
      var diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 44) goTo(current + (diff > 0 ? 1 : -1));
    }, { passive: true });

    /* Keyboard inside the carousel */
    track.addEventListener('keydown', function (e) {
      if (!active) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(current - 1); }
    });

    mq.addEventListener('change', function (e) { activate(e.matches); });
    activate(mq.matches);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFoundersCarousel);
  } else {
    initFoundersCarousel();
  }
})();