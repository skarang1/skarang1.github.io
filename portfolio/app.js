/* ── Config ───────────────────────────────────────────────── */
const ADMIN_HASH = '3e6d4b7e8d6cc69542a0c6ff0888c1dc571cd6357b34861d299248f447b72760';
// Default admin password: Sahithi@Portfolio25
// To change: open browser console, run: sha256('YourNewPassword')
// Then replace ADMIN_HASH above with the output.

const TYPEWRITER_STRINGS = [
  'Full-Stack Developer',
  'DevOps Enthusiast',
  'MS Software Engineering @ ASU',
  'Microservices & Cloud Native',
  'Open to Opportunities',
];

const STORAGE_KEY = 'sk_portfolio_projects';

/* ── Theme ────────────────────────────────────────────────── */
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = document.getElementById('theme-icon');

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  localStorage.setItem('sk_theme', theme);
  themeIcon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
}

applyTheme(localStorage.getItem('sk_theme') || 'dark');
themeToggle.addEventListener('click', () => {
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

/* ── Navbar ───────────────────────────────────────────────── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navAs    = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 100) current = s.id;
  });
  navAs.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });

/* ── Typewriter ───────────────────────────────────────────── */
const typeEl = document.getElementById('typewriter');
let ti = 0, ci = 0, deleting = false;

function type() {
  const current = TYPEWRITER_STRINGS[ti];
  if (!deleting) {
    typeEl.textContent = current.slice(0, ++ci);
    if (ci === current.length) {
      deleting = true;
      setTimeout(type, 1800);
      return;
    }
  } else {
    typeEl.textContent = current.slice(0, --ci);
    if (ci === 0) {
      deleting = false;
      ti = (ti + 1) % TYPEWRITER_STRINGS.length;
    }
  }
  setTimeout(type, deleting ? 50 : 80);
}
type();

/* ── Scroll reveal ────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } }),
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── Crypto ───────────────────────────────────────────────── */
async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
// Expose to console for password reset
window.sha256 = sha256;

/* ── Projects ─────────────────────────────────────────────── */
let baseProjects   = [];
let adminProjects  = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let currentFilter  = 'all';

async function loadProjects() {
  try {
    const res = await fetch('data/projects.json');
    if (!res.ok) throw new Error('fetch failed');
    baseProjects = await res.json();
  } catch {
    baseProjects = [];
  }
  renderProjects();
}

function allProjects() {
  return [
    ...baseProjects,
    ...adminProjects.map(p => ({ ...p, _admin: true })),
  ];
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  const list = currentFilter === 'featured'
    ? allProjects().filter(p => p.featured)
    : allProjects();

  if (!list.length) {
    grid.innerHTML = '<p class="projects-loading">No projects to display.</p>';
    return;
  }

  grid.innerHTML = list.map(p => projectCard(p)).join('');
  grid.querySelectorAll('.project-card.reveal').forEach(el => revealObserver.observe(el));
}

function projectCard(p) {
  const githubLink = p.github
    ? `<a href="${p.github}" target="_blank" rel="noopener" title="GitHub"><i class="fab fa-github"></i></a>`
    : '';
  const demoLink = p.demo
    ? `<a href="${p.demo}" target="_blank" rel="noopener" title="Live Demo"><i class="fas fa-external-link-alt"></i></a>`
    : '';
  const featured = p.featured
    ? '<span class="featured-badge"><i class="fas fa-star"></i> Featured</span>'
    : '';
  const period = p.period
    ? `<p class="project-period"><i class="fas fa-calendar-alt"></i> ${p.period}</p>`
    : '';
  const tags = (p.tags || []).map(t => `<span class="tag">${t}</span>`).join('');
  const source = p._admin
    ? '<span class="project-source"><i class="fas fa-lock"></i> admin-added</span>'
    : '';

  return `
    <div class="project-card reveal">
      ${featured}
      <div class="project-card-header">
        <h3>${escHtml(p.title)}</h3>
        <div class="project-links">${githubLink}${demoLink}</div>
      </div>
      ${period}
      <p class="project-desc">${escHtml(p.description)}</p>
      <div class="tag-group">${tags}</div>
      ${source}
    </div>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderProjects();
  });
});

loadProjects();

/* ── Admin modal ──────────────────────────────────────────── */
const adminModal   = document.getElementById('admin-modal');
const modalOverlay = document.getElementById('modal-overlay');
const modalClose   = document.getElementById('modal-close');
const adminLogin   = document.getElementById('admin-login');
const adminDash    = document.getElementById('admin-dashboard');
const passwordInput= document.getElementById('admin-password');
const loginBtn     = document.getElementById('login-btn');
const loginError   = document.getElementById('login-error');
const logoutBtn    = document.getElementById('logout-btn');
const exportBtn    = document.getElementById('export-btn');

let isLoggedIn = false;

document.getElementById('admin-trigger').addEventListener('click', openModal);
modalOverlay.addEventListener('click', closeModal);
modalClose.addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function openModal() {
  adminModal.classList.remove('hidden');
  if (isLoggedIn) showDashboard();
  else showLogin();
}
function closeModal() {
  adminModal.classList.add('hidden');
}
function showLogin() {
  adminLogin.classList.remove('hidden');
  adminDash.classList.add('hidden');
  passwordInput.value = '';
  loginError.classList.add('hidden');
  setTimeout(() => passwordInput.focus(), 50);
}
function showDashboard() {
  adminLogin.classList.add('hidden');
  adminDash.classList.remove('hidden');
  renderAdminList();
}

loginBtn.addEventListener('click', doLogin);
passwordInput.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

async function doLogin() {
  loginBtn.disabled = true;
  loginBtn.textContent = '…';
  const hash = await sha256(passwordInput.value);
  loginBtn.disabled = false;
  loginBtn.textContent = 'Login';
  if (hash === ADMIN_HASH) {
    isLoggedIn = true;
    loginError.classList.add('hidden');
    showDashboard();
  } else {
    loginError.classList.remove('hidden');
    passwordInput.value = '';
    passwordInput.focus();
  }
}

logoutBtn.addEventListener('click', () => {
  isLoggedIn = false;
  showLogin();
});

/* ── Add project form ─────────────────────────────────────── */
const addForm   = document.getElementById('add-project-form');
const formError = document.getElementById('form-error');
const tagInput  = document.getElementById('tag-input');
const tagsDisplay = document.getElementById('tags-display');
let currentTags = [];

function renderTagPills() {
  tagsDisplay.innerHTML = currentTags.map((t, i) =>
    `<span class="tag-pill">${escHtml(t)}<button type="button" data-i="${i}" aria-label="Remove ${t}">×</button></span>`
  ).join('');
  tagsDisplay.querySelectorAll('button').forEach(b => {
    b.addEventListener('click', () => {
      currentTags.splice(Number(b.dataset.i), 1);
      renderTagPills();
    });
  });
}

function addTag(val) {
  const tag = val.trim().replace(/,+$/, '').trim();
  if (tag && !currentTags.includes(tag)) {
    currentTags.push(tag);
    renderTagPills();
  }
  tagInput.value = '';
}

tagInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput.value); }
  if (e.key === 'Backspace' && !tagInput.value && currentTags.length) {
    currentTags.pop(); renderTagPills();
  }
});
tagInput.addEventListener('blur', () => { if (tagInput.value.trim()) addTag(tagInput.value); });

addForm.addEventListener('submit', e => {
  e.preventDefault();
  formError.classList.add('hidden');

  const title = document.getElementById('proj-title').value.trim();
  const desc  = document.getElementById('proj-desc').value.trim();
  const gh    = document.getElementById('proj-github').value.trim();
  const demo  = document.getElementById('proj-demo').value.trim();
  const period= document.getElementById('proj-period').value.trim();
  const feat  = document.getElementById('proj-featured').checked;

  if (!title || !desc) {
    formError.textContent = 'Title and description are required.';
    formError.classList.remove('hidden');
    return;
  }
  if (currentTags.length === 0) {
    formError.textContent = 'Please add at least one tag.';
    formError.classList.remove('hidden');
    return;
  }

  const project = {
    id: Date.now(),
    title, description: desc,
    tags: [...currentTags],
    github: gh || null,
    demo:   demo || null,
    period: period || null,
    featured: feat,
  };

  adminProjects.push(project);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(adminProjects));
  currentTags = [];
  renderTagPills();
  addForm.reset();
  renderAdminList();
  renderProjects();
});

function renderAdminList() {
  const list = document.getElementById('admin-projects-list');
  if (!adminProjects.length) {
    list.innerHTML = '<p class="no-admin-projects">No projects added yet.</p>';
    return;
  }
  list.innerHTML = adminProjects.map((p, i) => `
    <div class="admin-project-item">
      <span class="proj-name">${escHtml(p.title)}</span>
      ${p.featured ? '<span class="proj-source">★ featured</span>' : ''}
      <button class="delete-btn" data-i="${i}" title="Delete project">
        <i class="fas fa-trash"></i>
      </button>
    </div>`).join('');

  list.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm(`Delete "${adminProjects[btn.dataset.i].title}"?`)) return;
      adminProjects.splice(Number(btn.dataset.i), 1);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adminProjects));
      renderAdminList();
      renderProjects();
    });
  });
}

/* ── Export projects.json ─────────────────────────────────── */
exportBtn.addEventListener('click', () => {
  const all = [...baseProjects, ...adminProjects];
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: 'projects.json' });
  a.click();
  URL.revokeObjectURL(url);
});
