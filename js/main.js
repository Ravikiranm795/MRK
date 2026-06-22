/* ═══════════════════════════════════════════
   MRK INNOVATIONS — MAIN.JS
   Active Nav · Form Validation
═══════════════════════════════════════════ */

// ── Active Nav (path-based) ───────────────
function initActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ── Form Validation ───────────────────────
function showError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (!field || !error) return;
  field.classList.add('error');
  error.classList.add('visible');
}

function clearError(fieldId, errorId) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  if (!field || !error) return;
  field.classList.remove('error');
  error.classList.remove('visible');
}

function clearAllErrors() {
  document.querySelectorAll('.form-input.error, .form-select.error, .form-textarea.error')
    .forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.form-error-msg.visible')
    .forEach(el => el.classList.remove('visible'));
}

function validateForm() {
  clearAllErrors();
  let valid = true;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const name = document.getElementById('name');
  if (name && name.value.trim().length < 2) { showError('name', 'name-error'); valid = false; }

  const email = document.getElementById('email');
  if (email && !emailRe.test(email.value.trim())) { showError('email', 'email-error'); valid = false; }

  const service = document.getElementById('service');
  if (service && !service.value) { showError('service', 'service-error'); valid = false; }

  const message = document.getElementById('message');
  if (message && message.value.trim().length < 20) { showError('message', 'message-error'); valid = false; }

  return valid;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const successCard = document.getElementById('form-success-card');
  const sendAgain = document.getElementById('send-another-btn');
  if (!form) return;

  ['name', 'email', 'service', 'message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => clearError(id, id + '-error'));
      el.addEventListener('change', () => clearError(id, id + '-error'));
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm()) return;

    const btn = document.getElementById('submit-btn');
    const btnText = document.getElementById('submit-btn-text');
    if (btn) btn.disabled = true;
    if (btnText) btnText.textContent = 'Sending…';

    setTimeout(() => {
      form.style.display = 'none';
      if (successCard) successCard.classList.add('visible');
    }, 900);
  });

  if (sendAgain) {
    sendAgain.addEventListener('click', () => {
      if (successCard) successCard.classList.remove('visible');
      form.reset();
      clearAllErrors();
      form.style.display = '';
      const btn = document.getElementById('submit-btn');
      const btnText = document.getElementById('submit-btn-text');
      if (btn) btn.disabled = false;
      if (btnText) btnText.textContent = 'Send Message';
    });
  }
}

// ── Theme Toggle ──────────────────────────
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const icon = btn.querySelector('.theme-toggle-icon');
  const saved = localStorage.getItem('theme');
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (icon) icon.textContent = '🌙';
  }
  btn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'dark');
      if (icon) icon.textContent = '☀️';
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
      if (icon) icon.textContent = '🌙';
    }
  });
}

// ── Init ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initActiveNav();
  initContactForm();
  initThemeToggle();
});
