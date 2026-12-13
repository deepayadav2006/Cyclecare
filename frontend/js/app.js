/* ==========================================================================
   CycleCare — Shared Frontend Utilities, Auth Guard, Sidebar & API Client
   ========================================================================== */

const API_BASE = '/api';

// ---------- API Client ----------
async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  };
  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);
  let data = {};
  try {
    data = await response.json();
  } catch (e) {
    data = {};
  }

  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthRedirect) {
      const publicPaths = ['/', '/login', '/register', '/about', '/privacy'];
      if (!publicPaths.includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

// ---------- Auth Guard ----------
async function checkAuth(redirectIfUnauthenticated = true) {
  try {
    const response = await fetch(`${API_BASE}/auth/check`, {
      credentials: 'include',
      headers: { 'Accept': 'application/json' }
    });
    if (response.ok) {
      const res = await response.json();
      if (res && res.authenticated && res.user) {
        return res.user;
      }
    }
  } catch (e) {
    // network error or offline
  }
  if (redirectIfUnauthenticated) {
    window.location.href = '/login';
  }
  return null;
}

async function logoutUser() {
  try {
    await apiRequest('/auth/logout', { method: 'POST', skipAuthRedirect: true });
  } catch (e) {
    // ignore
  }
  window.location.href = '/login';
}

// ---------- Date & String Utilities ----------
function formatDate(dateInput, style = 'medium') {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '—';
  if (style === 'iso') {
    return d.toISOString().split('T')[0];
  }
  const opts = { timeZone: 'UTC' };
  if (style === 'short') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...opts });
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', ...opts });
}

function toInputDate(dateInput = new Date()) {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ---------- Toast Notifications ----------
function getToastContainer() {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  return container;
}

function showToast(message, type = 'info') {
  const container = getToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button type="button" style="background:none;border:none;cursor:pointer;font-size:1.1rem;color:inherit;" aria-label="Dismiss">&times;</button>
  `;
  toast.querySelector('button').addEventListener('click', () => toast.remove());
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) toast.remove();
  }, 4200);
}

// ---------- Modals & Tabs & Accordions ----------
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add('open');
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.remove('open');
}

function initTabs(container = document) {
  const tabBtns = container.querySelectorAll('.tab-btn[data-tab]');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-tab-group]') || container;
      const target = btn.getAttribute('data-tab');
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active', 'tab-btn--active'));
      btn.classList.add('active', 'tab-btn--active');
      group.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.toggle('active', panel.getAttribute('data-panel') === target);
      });
    });
  });
}

function initAccordions(container = document) {
  container.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      item.classList.toggle('open');
    });
  });
}

// ---------- Public Navbar ----------
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    });
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      drawer.classList.toggle('open');
    });
  }
}

// ---------- Categorized Sidebar Navigation (All 27 Authenticated Pages) ----------
const SIDEBAR_CATEGORIES = [
  {
    title: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: 'home' }
    ]
  },
  {
    title: 'Tracking',
    items: [
      { href: '/tracker', label: 'Period Tracker', icon: 'droplet' },
      { href: '/calendar', label: 'Cycle Calendar', icon: 'calendar' },
      { href: '/symptoms', label: 'Symptom Tracker', icon: 'activity' },
      { href: '/mood', label: 'Mood Tracker', icon: 'smile' }
    ]
  },
  {
    title: 'Body & Health',
    items: [
      { href: '/bodymap', label: 'My Body Map', icon: 'user' },
      { href: '/painsos', label: 'Period Pain SOS', icon: 'heart' },
      { href: '/phases', label: 'Cycle Phases', icon: 'sun' }
    ]
  },
  {
    title: 'Wellness',
    items: [
      { href: '/hydration', label: 'Hydration Tracker', icon: 'glass' },
      { href: '/sleep', label: 'Sleep Tracker', icon: 'moon' },
      { href: '/exercises', label: 'Exercise Library', icon: 'sparkles' },
      { href: '/selfcare', label: 'Daily Self-Care', icon: 'feather' }
    ]
  },
  {
    title: 'Nutrition',
    items: [
      { href: '/nutrition', label: 'Fruit & Nutrition', icon: 'leaf' },
      { href: '/meals', label: 'Daily Meal Ideas', icon: 'utensils' }
    ]
  },
  {
    title: 'Tools & Insights',
    items: [
      { href: '/journal', label: 'Health Journal', icon: 'book' },
      { href: '/report', label: 'Health Report', icon: 'file' },
      { href: '/reminders', label: 'Reminders', icon: 'bell' },
      { href: '/cycle-story', label: 'Cycle Story', icon: 'clock' },
      { href: '/insights', label: 'Cycle Insights', icon: 'chart' }
    ]
  },
  {
    title: 'Education',
    items: [
      { href: '/education', label: 'Health Education', icon: 'graduation' },
      { href: '/pcos', label: 'PCOS Awareness Hub', icon: 'shield' },
      { href: '/products', label: 'Period Products', icon: 'package' },
      { href: '/quiz', label: 'Myth or Fact Quiz', icon: 'help' }
    ]
  },
  {
    title: 'Preparation',
    items: [
      { href: '/care-routine', label: 'Personal Care Routine', icon: 'check-circle' },
      { href: '/doctor-prep', label: 'Doctor Visit Prep', icon: 'clipboard' },
      { href: '/emergency-kit', label: 'Emergency Kit', icon: 'briefcase' },
      { href: '/emergency-checklist', label: 'Emergency Checklist', icon: 'list' }
    ]
  }
];

function getIconSvg(name) {
  const icons = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>',
    glass: '<path d="M5 3h14l-1.5 16a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2L5 3z"/><line x1="6" y1="9" x2="18" y2="9"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sparkles: '<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    graduation: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    package: '<path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.heart}</svg>`;
}

function renderAppShell(user) {
  const sidebarEl = document.getElementById('sidebar');
  if (!sidebarEl) return;

  const currentPath = window.location.pathname.replace(/\.html$/, '') || '/dashboard';
  const navHtml = SIDEBAR_CATEGORIES.map(cat => `
    <div class="sidebar-category">
      <div class="sidebar-category-title">${escapeHtml(cat.title)}</div>
      ${cat.items.map(item => `
        <a href="${item.href}" class="sidebar-nav-item ${currentPath === item.href ? 'active' : ''}">
          ${getIconSvg(item.icon)}
          <span>${escapeHtml(item.label)}</span>
        </a>
      `).join('')}
    </div>
  `).join('');

  sidebarEl.innerHTML = `
    <div class="sidebar-header">
      <a href="/dashboard" class="nav-logo">
        <span class="nav-logo-mark">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </span>
        <span>CycleCare</span>
      </a>
      <button type="button" class="btn btn-ghost btn-icon hidden-desktop" id="sidebar-close-btn" aria-label="Close menu" style="display:none;">&times;</button>
    </div>
    <div class="sidebar-scroll">
      ${navHtml}
    </div>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="sidebar-user-name">${escapeHtml(user ? user.name : 'Member')}</div>
        <div class="sidebar-user-email">${escapeHtml(user ? user.email : '')}</div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" id="logout-btn" title="Log out">Log out</button>
    </div>
  `;

  // Overlay + Mobile Topbar
  let overlay = document.getElementById('sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'sidebar-overlay';
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }

  let topbar = document.getElementById('mobile-topbar');
  if (!topbar) {
    const main = document.querySelector('.main-content');
    if (main) {
      topbar = document.createElement('div');
      topbar.id = 'mobile-topbar';
      topbar.className = 'mobile-topbar';
      topbar.innerHTML = `
        <button type="button" class="sidebar-toggle" id="sidebar-open-btn" aria-label="Open navigation">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        <span class="nav-logo" style="font-size:1.25rem;">CycleCare</span>
        <a href="/painsos" class="btn btn-soft btn-sm">SOS</a>
      `;
      main.parentNode.insertBefore(topbar, main);
    }
  }

  const openBtn = document.getElementById('sidebar-open-btn');
  const toggleSidebar = (open) => {
    sidebarEl.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
  };
  if (openBtn) openBtn.addEventListener('click', () => toggleSidebar(true));
  overlay.addEventListener('click', () => toggleSidebar(false));
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logoutUser);
}

async function initAuthenticatedPage() {
  document.body.classList.add('app-body');
  const user = await checkAuth(true);
  if (!user) return null;
  renderAppShell(user);
  initTabs();
  initAccordions();
  return user;
}

// Mood display map
const MOOD_MAP = {
  happy: { emoji: '😊', label: 'Happy' },
  calm: { emoji: '😌', label: 'Calm' },
  anxious: { emoji: '😰', label: 'Anxious' },
  sad: { emoji: '😢', label: 'Sad' },
  irritable: { emoji: '😤', label: 'Irritable' },
  energetic: { emoji: '⚡', label: 'Energetic' },
  tired: { emoji: '😴', label: 'Tired' },
  neutral: { emoji: '😐', label: 'Neutral' }
};

const PHASE_LABELS = {
  menstrual: 'Menstrual Phase',
  follicular: 'Follicular Phase',
  ovulation: 'Ovulation Phase',
  luteal: 'Luteal Phase'
};

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
});
