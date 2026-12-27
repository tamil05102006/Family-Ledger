/* FAMILY LEDGER — Application Controller & Views */

const ROUTES = new Set([
  'splash',
  'login',
  'dashboard',
  'home',
  'animals',
  'agriculture',
  'power-loom',
  'history',
  'reports',
  'savings',
  'members',
  'settings',
]);

let state = loadState();
let currentRoute = getRouteFromHash();
let searchQuery = '';
let historyFilters = { business: 'all', type: 'all', method: 'all' };
let mobileDrawerOpen = false;
let notifOpen = false;

function t(key) {
  return (FL_I18N[state.lang] && FL_I18N[state.lang][key]) || FL_I18N.en[key] || key;
}

function getRouteFromHash() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
  if (ROUTES.has(raw)) return raw;
  return state.loggedIn ? 'dashboard' : 'splash';
}

function navigate(route) {
  if (!ROUTES.has(route)) route = 'dashboard';
  mobileDrawerOpen = false;
  notifOpen = false;
  currentRoute = route;
  if (window.location.hash !== '#' + route) {
    window.location.hash = '#' + route;
  } else {
    render();
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function applyTheme() {
  document.documentElement.classList.toggle('dark', Boolean(state.darkMode));
  document.documentElement.lang = state.lang;
}

function toggleDarkMode() {
  state.darkMode = !state.darkMode;
  saveState(state);
  applyTheme();
  render();
}

function setLang(lang) {
  state.lang = lang === 'ta' ? 'ta' : 'en';
  saveState(state);
  applyTheme();
  render();
}

function logout() {
  state.loggedIn = false;
  saveState(state);
  showToast(state.lang === 'ta' ? 'வெளியேறினீர்கள்' : 'Signed out of Family Ledger');
  navigate('login');
}

function showToast(message, variant = 'success') {
  const root = document.getElementById('toast-container');
  if (!root) return;
  const el = document.createElement('div');
  const palette =
    variant === 'error'
      ? 'bg-expense-red text-white border-expense-red'
      : 'bg-dark-green text-white border-primary-green';
  el.className = `animate-fade-up px-4 py-3 rounded-md border shadow-lg text-body-md font-semibold flex items-center gap-2 ${palette}`;
  el.innerHTML = `<span class="material-symbols-outlined text-[18px]" aria-hidden="true">${
    variant === 'error' ? 'error' : 'check_circle'
  }</span><span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 180ms ease-out';
    setTimeout(() => el.remove(), 200);
  }, 2800);
}

/* Compute Live Metrics from Base + User Additions */
function computeMetrics() {
  const userTx = state.transactions.filter((tx) => tx.isUserAdded);
  const userIncome = userTx.filter((tx) => tx.type === 'income').reduce((s, x) => s + Number(x.amount), 0);
  const userExpense = userTx.filter((tx) => tx.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);

  const todayISO = new Date().toISOString().slice(0, 10);
  const userTodayIn = userTx
    .filter((tx) => tx.type === 'income' && tx.date === todayISO)
    .reduce((s, x) => s + Number(x.amount), 0);
  const userTodayOut = userTx
    .filter((tx) => tx.type === 'expense' && tx.date === todayISO)
    .reduce((s, x) => s + Number(x.amount), 0);

  const ventures = {};
  for (const key of ['home', 'animals', 'agriculture', 'power-loom']) {
    const base = state.venturesBase[key];
    const addIn = userTx
      .filter((tx) => tx.business === key && tx.type === 'income')
      .reduce((s, x) => s + Number(x.amount), 0);
    const addOut = userTx
      .filter((tx) => tx.business === key && tx.type === 'expense')
      .reduce((s, x) => s + Number(x.amount), 0);
    ventures[key] = {
      income: base.income + addIn,
      expenses: base.expenses + addOut,
      profit: base.income + addIn - (base.expenses + addOut),
    };
  }

  const monthIncome = Object.values(ventures).reduce((s, v) => s + v.income, 0);
  const monthExpense = Object.values(ventures).reduce((s, v) => s + v.expenses, 0);
  const totalSavings = state.savingsGoals.reduce((s, g) => s + Number(g.saved), 0);

  const fyIncome = state.fyBase.income + userIncome;
  const fyExpense = state.fyBase.expenses + userExpense;
  const fyBalance = fyIncome - fyExpense;
  const marginPct = fyIncome > 0 ? ((fyBalance / fyIncome) * 100).toFixed(1) : '0.0';

  return {
    fyIncome,
    fyExpense,
    fyBalance,
    marginPct,
    totalSavings,
    todayIncome: state.todayBase.income + userTodayIn,
    todayExpense: state.todayBase.expenses + userTodayOut,
    monthIncome,
    monthExpense,
    monthProfit: monthIncome - monthExpense,
    ventures,
  };
}

/* Brand SVG Logo */
function brandLogo(size = 36) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="#15803D"/>
    <path d="M9 11C9 9.89543 9.89543 9 11 9H19V30H11C9.89543 30 9 29.1046 9 28V11Z" fill="#DCFCE7"/>
    <path d="M21 9H29C30.1046 9 31 9.89543 31 11V28C31 29.1046 30.1046 30 29 30H21V9Z" fill="#FFFFFF"/>
    <circle cx="15" cy="16" r="2.2" fill="#14532D"/>
    <path d="M11.5 23C11.5 21.067 13.067 19.5 15 19.5C16.933 19.5 18.5 21.067 18.5 23" stroke="#14532D" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M23 23L26 19.5L27.5 21L30 16.5" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M27.5 16.5H30V19" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function langPill(compact = false) {
  const enActive = state.lang === 'en';
  const activeCls = 'bg-light-primary text-light-on-primary';
  const idleCls = 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high';
  const pad = compact ? 'px-3 py-1 text-label-sm' : 'px-4 py-1.5 text-label-lg';
  return `<div class="inline-flex items-center rounded-full bg-light-surface-container dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-0.5 shadow-sm" role="group" aria-label="Language selection">
    <button type="button" onclick="setLang('en')" class="${pad} rounded-full font-label transition-colors duration-state-change cursor-pointer ${enActive ? activeCls : idleCls}">${compact ? 'EN' : 'English'}</button>
    <button type="button" onclick="setLang('ta')" class="${pad} rounded-full font-label transition-colors duration-state-change cursor-pointer ${!enActive ? activeCls : idleCls}">தமிழ்</button>
  </div>`;
}

/* ==================== TOOLTIP HELPERS ==================== */
window.flShowTip = function (evt, text) {
  const tip = document.getElementById('fl-tooltip');
  if (!tip) return;
  tip.textContent = text;
  tip.hidden = false;
  tip.style.left = Math.min(evt.clientX + 12, window.innerWidth - 180) + 'px';
  tip.style.top = evt.clientY - 36 + 'px';
};
window.flHideTip = function () {
  const tip = document.getElementById('fl-tooltip');
  if (tip) tip.hidden = true;
};

/* ==================== VIEWS ==================== */
function renderSplash() {
  return `<div class="min-h-screen flex flex-col justify-between bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
    <header class="w-full max-w-6xl mx-auto px-4 sm:px-gutter-lg py-gutter-lg flex items-center justify-between gap-4">
      <div class="flex items-center gap-gutter-sm">
        ${brandLogo(40)}
        <div class="flex flex-col">
          <span class="font-headline text-title-md tracking-tight">FAMILY LEDGER</span>
          <span class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('brand_sub_splash')}</span>
        </div>
      </div>
      <div class="flex items-center gap-2">
        ${langPill(false)}
        <button type="button" onclick="toggleDarkMode()" aria-label="Toggle theme" class="inline-flex items-center justify-center w-10 h-10 rounded-full fl-card text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">${state.darkMode ? 'light_mode' : 'dark_mode'}</span>
        </button>
      </div>
    </header>

    <main class="w-full max-w-6xl mx-auto px-4 sm:px-gutter-lg py-gutter-lg lg:py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
      <div class="lg:col-span-6 flex flex-col gap-gutter-lg animate-fade-up">
        <div class="inline-flex items-center gap-gutter-sm self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">verified_user</span>
          <span class="font-label text-label-sm">${t('splash_badge')}</span>
        </div>

        <div class="flex flex-col gap-gutter-sm">
          <h1 class="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">${t('splash_title')}</h1>
          <p class="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">${t('splash_subtitle')}</p>
        </div>

        <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-gutter-sm">
          <button type="button" onclick="enterDemo('home')" class="fl-card fl-card-interactive flex items-center gap-2 rounded px-3.5 py-2.5 text-left whitespace-nowrap">
            <span class="material-symbols-outlined text-[20px] text-primary-green shrink-0" aria-hidden="true">home</span>
            <span class="font-label text-label-lg">${t('biz_home')}</span>
          </button>
          <button type="button" onclick="enterDemo('animals')" class="fl-card fl-card-interactive flex items-center gap-2 rounded px-3.5 py-2.5 text-left whitespace-nowrap">
            <span class="material-symbols-outlined text-[20px] text-primary-green shrink-0" aria-hidden="true">pets</span>
            <span class="font-label text-label-lg">${t('biz_animals')}</span>
          </button>
          <button type="button" onclick="enterDemo('agriculture')" class="fl-card fl-card-interactive flex items-center gap-2 rounded px-3.5 py-2.5 text-left whitespace-nowrap">
            <span class="material-symbols-outlined text-[20px] text-primary-green shrink-0" aria-hidden="true">eco</span>
            <span class="font-label text-label-lg">${t('biz_agri')}</span>
          </button>
          <button type="button" onclick="enterDemo('power-loom')" class="fl-card fl-card-interactive flex items-center gap-2 rounded px-3.5 py-2.5 text-left whitespace-nowrap">
            <span class="material-symbols-outlined text-[20px] text-primary-green shrink-0" aria-hidden="true">precision_manufacturing</span>
            <span class="font-label text-label-lg">${t('biz_loom')}</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
          <button type="button" onclick="navigate('login')" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green focus-visible:ring-offset-2 transition-colors duration-state-change cursor-pointer shadow-sm">
            <span>${t('splash_cta')}</span>
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
          </button>
          <button type="button" onclick="enterDemo('dashboard')" class="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
            <span class="material-symbols-outlined text-[18px] text-primary-green" aria-hidden="true">dashboard</span>
            <span>${t('nav_dashboard')}</span>
          </button>
        </div>
        <span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('splash_hint')}</span>
      </div>

      <div class="lg:col-span-6 flex justify-center">
        <div class="w-full max-w-lg fl-card rounded-lg p-gutter-md animate-float">
          <img src="./assets/images/splash_illustration.jpg" alt="FAMILY LEDGER financial growth and multi-venture family accounting illustration" class="w-full h-72 sm:h-80 object-cover rounded-md">
          <div class="mt-gutter-md flex items-center justify-between px-gutter-sm">
            <div class="flex items-center gap-gutter-sm">
              <span class="w-2.5 h-2.5 rounded-full bg-income-green"></span>
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('splash_ledgers')}</span>
            </div>
            <span class="font-mono text-mono-md text-primary-green dark:text-dark-primary tabular-nums">₹ ${t('splash_clarity')}</span>
          </div>
        </div>
      </div>
    </main>

    <footer class="w-full max-w-6xl mx-auto px-4 sm:px-gutter-lg py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('splash_footer')}</p>
      <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">English • தமிழ்</p>
    </footer>
  </div>`;
}

function renderLogin() {
  return `<div class="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
    <aside class="hidden lg:flex lg:col-span-6 bg-dark-green text-light-on-primary p-gutter-xl flex-col justify-between min-h-screen">
      <a href="#splash" class="flex items-center gap-gutter-sm self-start">
        ${brandLogo(40)}
        <div>
          <p class="font-headline text-title-lg text-light-on-primary">FAMILY LEDGER</p>
          <p class="font-body text-label-sm text-primary-container">${t('splash_title')}</p>
        </div>
      </a>

      <div class="my-auto py-gutter-xl flex flex-col gap-gutter-lg max-w-lg">
        <div class="rounded-lg overflow-hidden border border-dark-secondary/30 bg-primary-green/30 p-gutter-sm">
          <img src="./assets/images/login_illustration.jpg" alt="Family reviewing business and household accounts" class="w-full h-72 object-cover rounded-md">
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <h2 class="font-headline text-headline-lg text-light-on-primary">${t('login_panel_title')}</h2>
          <p class="font-body text-body-md text-primary-container">${t('login_panel_sub')}</p>
        </div>
      </div>

      <div class="flex items-center justify-between text-primary-container font-label text-label-sm">
        <span>${t('login_panel_role')}</span>
        <span>English • தமிழ்</span>
      </div>
    </aside>

    <main class="lg:col-span-6 flex flex-col justify-center items-center p-6 sm:p-gutter-xl">
      <div class="w-full max-w-md flex flex-col gap-gutter-lg animate-fade-up">
        <div class="flex items-center justify-between">
          <a href="#splash" class="lg:hidden flex items-center gap-2">
            ${brandLogo(32)}
            <span class="font-headline text-title-md">FAMILY LEDGER</span>
          </a>
          <div class="ml-auto flex items-center gap-2">
            ${langPill(true)}
            <button type="button" onclick="toggleDarkMode()" aria-label="Toggle theme" class="inline-flex items-center justify-center w-9 h-9 rounded-full fl-card cursor-pointer">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${state.darkMode ? 'light_mode' : 'dark_mode'}</span>
            </button>
          </div>
        </div>

        <div class="fl-card rounded-lg p-6 sm:p-gutter-xl flex flex-col gap-gutter-lg">
          <div class="flex flex-col gap-gutter-xs">
            <h1 class="font-headline text-headline-lg">${t('login_title')}</h1>
            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('login_subtitle')}</p>
          </div>

          <button
            type="button"
            onclick="openGoogleSignInModal()"
            class="w-full inline-flex items-center justify-center gap-3 px-gutter-lg py-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg transition-colors duration-state-change cursor-pointer shadow-sm"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <span>${t('login_google')}</span>
          </button>

          <div class="relative flex items-center">
            <div class="flex-1 border-t border-light-outline-variant dark:border-dark-outline-variant"></div>
            <span class="px-3 text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">${t('login_or')}</span>
            <div class="flex-1 border-t border-light-outline-variant dark:border-dark-outline-variant"></div>
          </div>

          <form class="flex flex-col gap-gutter-md" onsubmit="handleLogin(event)">
            <label class="flex flex-col gap-gutter-xs">
              <span class="font-label text-label-lg">${t('login_email')}</span>
              <div class="relative flex items-center">
                <span aria-hidden="true" class="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none">mail</span>
                <input id="login-email" type="email" required value="${escapeHtml(state.user.email || '')}" placeholder="${t('login_email_placeholder')}" autocomplete="email" class="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface pl-10 pr-3 py-2.5 text-body-md focus:border-primary-green focus:ring-1 focus:ring-primary-green focus:outline-none">
              </div>
            </label>

            <label class="flex flex-col gap-gutter-xs">
              <span class="font-label text-label-lg">${t('login_password')}</span>
              <div class="relative flex items-center">
                <span aria-hidden="true" class="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none">lock</span>
                <input id="login-password" type="password" required placeholder="Enter password" autocomplete="current-password" class="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface pl-10 pr-10 py-2.5 text-body-md focus:border-primary-green focus:ring-1 focus:ring-primary-green focus:outline-none">
                <button type="button" onclick="togglePasswordVisibility()" aria-label="Show or hide password" class="absolute right-3 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface cursor-pointer">
                  <span id="eye-icon" class="material-symbols-outlined text-[20px]" aria-hidden="true">visibility</span>
                </button>
              </div>
            </label>

            <p id="login-error" hidden class="text-body-md text-expense-red font-semibold"></p>

            <div class="flex items-center justify-between gap-gutter-sm">
              <label class="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input type="checkbox" checked class="rounded border-border text-primary-green focus:ring-primary-green">
                <span class="font-body text-body-md">${t('login_remember')}</span>
              </label>
              <button type="button" onclick="handleForgotPassword()" class="font-label text-label-lg text-primary-green dark:text-dark-primary hover:underline cursor-pointer">${t('login_forgot')}</button>
            </div>

            <button type="submit" class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green focus-visible:ring-offset-2 transition-colors duration-state-change cursor-pointer mt-1">
              <span>${t('login_btn')}</span>
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </button>
          </form>
        </div>

        <p class="text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('login_demo')}</p>
      </div>
    </main>
  </div>`;
}

function navItems() {
  return [
    { id: 'dashboard', icon: 'dashboard', label: t('nav_dashboard') },
    { id: 'home', icon: 'home', label: t('nav_home') },
    { id: 'animals', icon: 'pets', label: t('nav_animals') },
    { id: 'agriculture', icon: 'eco', label: t('nav_agriculture') },
    { id: 'power-loom', icon: 'precision_manufacturing', label: t('nav_loom') },
    { divider: true },
    { action: "openTxModal()", icon: 'add_circle', label: t('nav_add'), accent: true },
    { id: 'history', icon: 'receipt_long', label: t('nav_history') },
    { id: 'reports', icon: 'bar_chart', label: t('nav_reports') },
    { id: 'savings', icon: 'savings', label: t('nav_savings') },
    { id: 'members', icon: 'group', label: t('nav_members') },
    { id: 'settings', icon: 'settings', label: t('nav_settings') },
  ];
}

function renderSidebarContent() {
  return `
    <div class="flex flex-col gap-gutter-lg">
      <a href="#dashboard" class="flex items-center gap-gutter-sm px-gutter-sm pt-gutter-xs">
        ${brandLogo(36)}
        <div class="flex flex-col">
          <span class="font-headline text-title-md leading-tight">FAMILY LEDGER</span>
          <span class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('brand_sub')}</span>
        </div>
      </a>
      <nav aria-label="Main navigation" class="flex flex-col gap-1">
        ${navItems()
          .map((item) => {
            if (item.divider) {
              return `<div class="my-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant"></div>`;
            }
            if (item.action) {
              return `<button type="button" onclick="${item.action}" class="w-full text-left flex items-center gap-gutter-sm px-3 py-2.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg transition-colors duration-state-change cursor-pointer">
                <span class="material-symbols-outlined text-[20px] text-primary-green dark:text-dark-primary" aria-hidden="true">${item.icon}</span>
                <span>${item.label}</span>
              </button>`;
            }
            const active = currentRoute === item.id;
            return `<a href="#${item.id}" class="flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
              active
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
            }">
              <span class="material-symbols-outlined text-[20px] ${
                active ? '' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }" aria-hidden="true">${item.icon}</span>
              <span>${item.label}</span>
            </a>`;
          })
          .join('')}
      </nav>
    </div>
    <div class="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
      <button type="button" onclick="logout()" class="w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded text-expense-red dark:text-dark-error hover:bg-expense-container/50 dark:hover:bg-red-950/40 font-label text-label-lg transition-colors duration-state-change cursor-pointer">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>
        <span>${t('nav_logout')}</span>
      </button>
    </div>
  `;
}

function renderShell(innerHtml) {
  const unread = state.notifications.filter((n) => !n.read).length;
  return `<div class="min-h-screen w-full overflow-x-clip flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
    <!-- Persistent Desktop Sidebar -->
    <aside class="hidden lg:flex w-64 shrink-0 bg-light-surface-container dark:bg-dark-surface-container border-r border-light-outline-variant dark:border-dark-outline-variant sticky top-0 h-screen overflow-y-auto flex-col justify-between p-gutter-md">
      ${renderSidebarContent()}
    </aside>

    <!-- Collapsible Mobile Drawer -->
    <div ${mobileDrawerOpen ? '' : 'hidden'} class="fixed inset-0 z-40 lg:hidden flex bg-slate-900/50">
      <aside class="w-72 max-w-[85vw] bg-light-surface-container dark:bg-dark-surface-container h-full overflow-y-auto flex flex-col justify-between p-gutter-md shadow-xl">
        <div>
          <div class="flex justify-end mb-1">
            <button type="button" onclick="toggleMobileDrawer()" aria-label="Close menu" class="p-1.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>
          ${renderSidebarContent()}
        </div>
      </aside>
      <div class="flex-1" onclick="toggleMobileDrawer()"></div>
    </div>

    <!-- Main Column -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Top Header -->
      <header class="sticky top-0 z-30 bg-light-surface-container/95 dark:bg-dark-surface-container/95 backdrop-blur border-b border-light-outline-variant dark:border-dark-outline-variant px-3 sm:px-4 lg:px-page-margin py-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-1 min-w-0 max-w-md">
          <button type="button" onclick="toggleMobileDrawer()" aria-label="Open menu" class="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant shrink-0 cursor-pointer">
            <span class="material-symbols-outlined text-[20px]">menu</span>
          </button>
          <a href="#dashboard" class="sm:hidden flex items-center gap-1.5 min-w-0">
            ${brandLogo(28)}
            <span class="hidden min-[400px]:inline font-headline text-[14px] font-bold truncate">FAMILY LEDGER</span>
          </a>
          <div class="hidden sm:flex relative items-center w-full min-w-0">
            <span aria-hidden="true" class="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none">search</span>
            <input id="global-search" type="search" value="${escapeHtml(searchQuery)}" oninput="handleGlobalSearch(this.value)" onkeydown="if(event.key==='Enter'){searchQuery=this.value;navigate('history');}" placeholder="${t('search_placeholder')}" class="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-10 pr-3 py-2 text-body-md placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-primary-green focus:ring-1 focus:ring-primary-green focus:outline-none">
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          ${langPill(true)}
          <button type="button" onclick="toggleDarkMode()" aria-label="Toggle light or dark mode" class="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer">
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">${state.darkMode ? 'light_mode' : 'dark_mode'}</span>
          </button>

          <!-- Notifications -->
          <div class="relative">
            <button type="button" onclick="toggleNotif()" aria-label="Notifications (${unread} unread)" class="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
              ${
                unread > 0
                  ? `<span class="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-expense-red text-white font-label text-[11px] tabular-nums">${unread}</span>`
                  : ''
              }
            </button>
            <div ${notifOpen ? '' : 'hidden'} class="absolute right-0 mt-2 w-80 max-w-[90vw] fl-card rounded-md p-3 shadow-xl z-40">
              <div class="flex items-center justify-between pb-2 mb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span class="font-title text-title-md">Notifications</span>
                <button type="button" onclick="markAllNotifsRead()" class="text-label-sm font-label text-primary-green dark:text-dark-primary hover:underline cursor-pointer">Mark all read</button>
              </div>
              <div class="flex flex-col gap-2">
                ${state.notifications.length ? state.notifications
                  .map(
                    (n) => `<button type="button" onclick="openNotif('${n.id}','${n.route}')" class="text-left p-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer ${
                      n.read ? 'opacity-60' : 'bg-light-surface dark:bg-dark-surface'
                    }">
                      <p class="font-label text-label-lg flex items-center gap-1.5">${
                        n.read ? '' : '<span class="w-2 h-2 rounded-full bg-expense-red shrink-0"></span>'
                      }${escapeHtml(n.title)}</p>
                      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">${escapeHtml(n.desc)}</p>
                    </button>`
                  )
                  .join('') : `<p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-3 text-center">No notifications.</p>`}
              </div>
            </div>
          </div>

          <!-- Profile -->
          <a href="#settings" class="hidden sm:flex items-center gap-gutter-sm pl-gutter-sm border-l border-light-outline-variant dark:border-dark-outline-variant">
            ${state.user.avatar
              ? `<img src="${state.user.avatar}" alt="${escapeHtml(state.user.name)}" class="w-9 h-9 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant">`
              : `<span class="w-9 h-9 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm inline-flex items-center justify-center">${escapeHtml((state.user.name || 'FA').split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase())}</span>`}
            <div class="hidden md:flex flex-col">
              <span class="font-label text-label-lg leading-tight">${escapeHtml(state.user.name)}</span>
              <span class="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">${t('role_admin')}</span>
            </div>
          </a>
        </div>
      </header>

      <!-- Page Body -->
      <main class="p-4 lg:p-page-margin pb-24 lg:pb-page-margin flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto animate-fade-up">
        ${innerHtml}
      </main>
    </div>

    <!-- Mobile Bottom Navigation -->
    <nav id="mobile-bottom-nav" aria-label="Mobile quick navigation" class="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-5 h-16">
      ${[
        { id: 'dashboard', icon: 'dashboard', label: state.lang === 'ta' ? 'முகப்பு' : 'Dashboard' },
        { id: 'home', icon: 'home', label: state.lang === 'ta' ? 'வீடு' : 'Home' },
        { id: 'animals', icon: 'pets', label: state.lang === 'ta' ? 'பண்ணை' : 'Animals' },
        { id: 'agriculture', icon: 'eco', label: state.lang === 'ta' ? 'விவ.' : 'Agri' },
        { id: 'power-loom', icon: 'precision_manufacturing', label: state.lang === 'ta' ? 'தறி' : 'Loom' },
      ]
        .map((tab) => {
          const active = currentRoute === tab.id;
          return `<a href="#${tab.id}" class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
            active ? 'text-primary-green dark:text-dark-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }">
            <span class="material-symbols-outlined text-[20px]">${tab.icon}</span>
            <span class="truncate max-w-[68px]">${tab.label}</span>
          </a>`;
        })
        .join('')}
    </nav>
  </div>`;
}

/* ==================== SVG CHART BUILDERS ==================== */
function renderIncomeExpenseBarChart(series) {
  const maxVal = Math.max(...series.flatMap((d) => [d.income, d.expenses]), 300000);
  const scaleMax = Math.ceil(maxVal / 100000) * 100000;
  const chartH = 135;
  const baseY = 150;
  const ticks = [0, 1, 2, 3].map((i) => ({
    label: i === 0 ? '0' : `${((scaleMax * i) / 300000).toFixed(0)}L`,
    y: baseY - (chartH * i) / 3,
  }));

  return `<svg viewBox="0 0 480 180" class="w-full h-44" role="img" aria-label="Income vs Expenses bar chart">
    ${ticks
      .map(
        (tk, i) => `<line x1="36" y1="${tk.y}" x2="464" y2="${tk.y}" stroke="#E2E8F0" class="chart-grid" ${
          i > 0 ? 'stroke-dasharray="3 3"' : ''
        } stroke-width="1"/>
        <text x="4" y="${tk.y + 4}" fill="#64748B" class="chart-label" font-size="11">${tk.label}</text>`
      )
      .join('')}
    ${series
      .map((d, idx) => {
        const x = 52 + idx * 70;
        const hIn = d.income > 0 ? Math.max(4, (d.income / scaleMax) * chartH) : 0;
        const hEx = d.expenses > 0 ? Math.max(4, (d.expenses / scaleMax) * chartH) : 0;
        const isLast = idx === series.length - 1;
        return `<g>
          ${hIn > 0 ? `<rect x="${x}" y="${baseY - hIn}" width="18" height="${hIn}" rx="3" fill="${isLast ? '#15803D' : '#16A34A'}"
            onmousemove="flShowTip(event,'${d.month} Income: ${formatINR(d.income)}')" onmouseleave="flHideTip()" class="cursor-pointer"/>` : ''}
          ${hEx > 0 ? `<rect x="${x + 22}" y="${baseY - hEx}" width="18" height="${hEx}" rx="3" fill="#DC2626"
            onmousemove="flShowTip(event,'${d.month} Expenses: ${formatINR(d.expenses)}')" onmouseleave="flHideTip()" class="cursor-pointer"/>` : ''}
          <text x="${x + 10}" y="168" fill="${isLast ? '#1E293B' : '#64748B'}" class="${
            isLast ? 'chart-label-strong' : 'chart-label'
          }" font-size="11" ${isLast ? 'font-weight="600"' : ''}>${d.month}</text>
        </g>`;
      })
      .join('')}
  </svg>`;
}

function renderBalanceLineChart(series) {
  const maxVal = Math.max(...series.map((d) => d.balance), 10000);
  const minVal = Math.min(...series.map((d) => d.balance), 0);
  const span = Math.max(1, maxVal - minVal);
  const pts = series.map((d, i) => {
    const x = 55 + i * 75;
    const norm = Math.max(0, Math.min(1, (d.balance - minVal) / span));
    const y = 150 - norm * 105;
    return { x, y, ...d };
  });
  const lineStr = pts.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');
  const areaStr = `${lineStr} ${pts[pts.length - 1].x},150 ${pts[0].x},150`;
  return `<svg viewBox="0 0 480 180" class="w-full h-44" role="img" aria-label="Monthly financial trend line chart">
    <line x1="36" y1="150" x2="464" y2="150" stroke="#E2E8F0" class="chart-grid" stroke-width="1"/>
    <line x1="36" y1="100" x2="464" y2="100" stroke="#E2E8F0" class="chart-grid" stroke-dasharray="3 3" stroke-width="1"/>
    <line x1="36" y1="50" x2="464" y2="50" stroke="#E2E8F0" class="chart-grid" stroke-dasharray="3 3" stroke-width="1"/>
    <polygon points="${areaStr}" fill="#DCFCE7" class="chart-area" opacity="0.65"/>
    <polyline fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${lineStr}"/>
    ${pts
      .map((p, i) => {
        const last = i === pts.length - 1;
        return `<circle cx="${p.x}" cy="${p.y.toFixed(1)}" r="${last ? 5.5 : 4.5}" fill="${last ? '#14532D' : '#15803D'}" stroke="#FFFFFF" stroke-width="1.5"
          onmousemove="flShowTip(event,'${p.month} Net Balance: ${formatINR(p.balance)}')" onmouseleave="flHideTip()" class="cursor-pointer"/>
          <text x="${p.x - 10}" y="168" fill="${last ? '#1E293B' : '#64748B'}" class="${last ? 'chart-label-strong' : 'chart-label'}" font-size="11" ${
            last ? 'font-weight="600"' : ''
          }>${p.month}</text>`;
      })
      .join('')}
  </svg>`;
}

function renderDonutSVG(segments, centerTitle, centerSub, size = 144) {
  const r = 50;
  const circ = 2 * Math.PI * r; // ~314.16
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  let offset = 0;
  return `<svg viewBox="0 0 140 140" style="width:${size}px;height:${size}px" role="img" aria-label="Breakdown chart">
    <circle cx="70" cy="70" r="${r}" fill="none" stroke="#E2E8F0" class="chart-track" stroke-width="20"/>
    ${total > 0 ? segments
      .map((seg) => {
        if (!seg.value) return '';
        const len = (seg.value / total) * circ;
        const el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${seg.color}" stroke-width="20"
          stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 70 70)"
          onmousemove="flShowTip(event,'${escapeHtml(seg.label)}: ${formatINR(seg.value)} (${Math.round((seg.value / total) * 100)}%)')"
          onmouseleave="flHideTip()" class="cursor-pointer"/>`;
        offset += len;
        return el;
      })
      .join('') : ''}
    <text x="70" y="68" text-anchor="middle" fill="#1E293B" class="chart-donut-center" font-size="13" font-weight="700">${escapeHtml(centerTitle)}</text>
    <text x="70" y="83" text-anchor="middle" fill="#64748B" class="chart-donut-sub" font-size="10">${escapeHtml(centerSub)}</text>
  </svg>`;
}

/* ==================== MAIN DASHBOARD ==================== */
function renderDashboard() {
  const m = computeMetrics();
  const series = state.monthlySeries.map((item, idx) =>
    idx === state.monthlySeries.length - 1
      ? { ...item, income: m.monthIncome, expenses: m.monthExpense, balance: m.monthProfit }
      : item
  );

  const profitList = [
    { key: 'animals', name: `${businessLabel('animals', state.lang)} (Dairy)`, val: m.ventures.animals.profit, color: 'bg-primary-green' },
    { key: 'power-loom', name: businessLabel('power-loom', state.lang), val: m.ventures['power-loom'].profit, color: 'bg-income-green' },
    { key: 'home', name: `${businessLabel('home', state.lang)} (Household)`, val: m.ventures.home.profit, color: 'bg-dark-green' },
    { key: 'agriculture', name: businessLabel('agriculture', state.lang), val: m.ventures.agriculture.profit, color: 'bg-info' },
  ].sort((a, b) => b.val - a.val);
  const maxProfit = Math.max(...profitList.map((p) => p.val), 1);
  const totalProfit = profitList.reduce((s, p) => s + p.val, 0) || 1;

  const expenseSegments = [
    { label: 'Yarn & Loom', value: m.ventures['power-loom'].expenses, color: '#15803D' },
    { label: 'Household', value: m.ventures.home.expenses, color: '#DC2626' },
    { label: 'Feed & Dairy', value: m.ventures.animals.expenses, color: '#D97706' },
    { label: 'Seeds & Labour', value: m.ventures.agriculture.expenses, color: '#0284C7' },
  ];

  const q = searchQuery.trim().toLowerCase();
  const recentTx = state.transactions
    .filter((tx) => {
      if (!q) return true;
      return `${tx.id} ${tx.business} ${tx.category} ${tx.description} ${tx.method}`.toLowerCase().includes(q);
    })
    .slice(0, 6);

  const pendingDueCount = state.pendingPayments.filter((p) => !p.paid).length;

  return `
    <!-- Header & Quick Actions -->
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex flex-col gap-1">
        <div class="flex flex-wrap items-center gap-gutter-sm">
          <h1 class="font-headline text-headline-lg">${t('dash_title')}</h1>
        </div>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('dash_subtitle')}</p>
      </div>
      <div class="flex flex-wrap items-center gap-gutter-sm no-print">
        <button type="button" onclick="openTxModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green transition-colors cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          <span>${t('btn_add_tx')}</span>
        </button>
        <button type="button" onclick="openVoiceModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px] text-primary-green dark:text-dark-primary" aria-hidden="true">mic</span>
          <span>${t('btn_voice')}</span>
        </button>
        <button type="button" onclick="handleExport()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">download</span>
          <span>${t('btn_export')}</span>
        </button>
      </div>
    </div>

    <!-- 4 Primary KPIs -->
    <section aria-label="Primary financial summary" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
      <article class="fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('kpi_income')}</span>
          <span class="w-9 h-9 rounded bg-primary-container text-primary-green inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">trending_up</span></span>
        </div>
        <div>
          <p class="font-headline text-headline-lg tabular-nums">${formatINR(m.fyIncome)}</p>
          <p class="font-body text-body-md text-primary-green dark:text-dark-primary mt-1">${state.transactions.filter((x) => x.type === 'income').length} income entries</p>
        </div>
      </article>

      <article class="fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('kpi_expense')}</span>
          <span class="w-9 h-9 rounded bg-expense-container text-expense-red inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">trending_down</span></span>
        </div>
        <div>
          <p class="font-headline text-headline-lg tabular-nums">${formatINR(m.fyExpense)}</p>
          <p class="font-body text-body-md text-expense-red dark:text-dark-error mt-1">${state.transactions.filter((x) => x.type === 'expense').length} expense entries</p>
        </div>
      </article>

      <article class="fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('kpi_balance')}</span>
          <span class="w-9 h-9 rounded bg-primary-container text-dark-green inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">account_balance_wallet</span></span>
        </div>
        <div>
          <p class="font-headline text-headline-lg text-primary-green dark:text-dark-primary tabular-nums">${formatINR(m.fyBalance)}</p>
          <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">${m.marginPct}% net savings margin</p>
        </div>
      </article>

      <article onclick="navigate('savings')" class="fl-card fl-card-interactive rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
        <div class="flex items-center justify-between">
          <span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('kpi_savings')}</span>
          <span class="w-9 h-9 rounded bg-info-container text-on-info-container inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">savings</span></span>
        </div>
        <div>
          <p class="font-headline text-headline-lg tabular-nums">${formatINR(m.totalSavings)}</p>
          <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">${state.savingsGoals.length} active family goals</p>
        </div>
      </article>
    </section>

    <!-- Today & Monthly Strip -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
      <div class="fl-card rounded-md px-gutter-lg py-gutter-md flex items-center justify-between">
        <div><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('today_income')}</p><p class="font-headline text-title-lg text-primary-green dark:text-dark-primary tabular-nums mt-0.5">${formatINR(m.todayIncome, true)}</p></div>
        <span class="material-symbols-outlined text-[22px] text-primary-green dark:text-dark-primary">arrow_downward</span>
      </div>
      <div class="fl-card rounded-md px-gutter-lg py-gutter-md flex items-center justify-between">
        <div><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('today_expense')}</p><p class="font-headline text-title-lg text-expense-red dark:text-dark-error tabular-nums mt-0.5">${formatINR(-m.todayExpense, true)}</p></div>
        <span class="material-symbols-outlined text-[22px] text-expense-red dark:text-dark-error">arrow_upward</span>
      </div>
      <div class="fl-card rounded-md px-gutter-lg py-gutter-md flex items-center justify-between">
        <div><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('month_income')}</p><p class="font-headline text-title-lg tabular-nums mt-0.5">${formatINR(m.monthIncome)}</p></div>
        <span class="material-symbols-outlined text-[22px] text-primary-green dark:text-dark-primary">calendar_today</span>
      </div>
      <div class="fl-card rounded-md px-gutter-lg py-gutter-md flex items-center justify-between">
        <div><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('month_expense')}</p><p class="font-headline text-title-lg tabular-nums mt-0.5">${formatINR(m.monthExpense)}</p></div>
        <span class="material-symbols-outlined text-[22px] text-expense-red dark:text-dark-error">payments</span>
      </div>
    </section>

    <!-- Business-wise Overview -->
    <section class="flex flex-col gap-gutter-sm">
      <h2 class="font-headline text-title-lg">${t('biz_overview')}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        ${[
          { key: 'home', icon: 'home', tag: 'Monthly', profitLabel: t('balance') },
          { key: 'animals', icon: 'pets', tag: `${state.animals.reduce((s, a) => s + Number(a.qty), 0)} Head`, profitLabel: t('net_profit') },
          { key: 'agriculture', icon: 'eco', tag: `${state.crops.reduce((s, c) => s + Number(c.acres), 0).toFixed(1)} Acres`, profitLabel: t('net_profit') },
          { key: 'power-loom', icon: 'precision_manufacturing', tag: `${state.loomOrders.length} Orders`, profitLabel: t('net_profit') },
        ]
          .map((b) => {
            const v = m.ventures[b.key];
            return `<article onclick="navigate('${b.key}')" class="fl-card fl-card-interactive rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-gutter-sm">
                  <span class="w-8 h-8 rounded bg-primary-container text-primary-green inline-flex items-center justify-center"><span class="material-symbols-outlined text-[18px]">${b.icon}</span></span>
                  <span class="font-title text-title-md">${businessLabel(b.key, state.lang)}</span>
                </div>
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${b.tag}</span>
              </div>
              <div class="flex justify-between text-body-md pt-1"><span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('income')}</span><span class="font-semibold text-primary-green dark:text-dark-primary tabular-nums">${formatINR(v.income)}</span></div>
              <div class="flex justify-between text-body-md"><span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('expenses')}</span><span class="font-semibold text-expense-red dark:text-dark-error tabular-nums">${formatINR(v.expenses)}</span></div>
              <div class="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-between font-label text-label-lg">
                <span>${b.profitLabel}</span>
                <span class="${v.profit >= 0 ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'} tabular-nums">${formatINR(v.profit)}</span>
              </div>
            </article>`;
          })
          .join('')}
      </div>
    </section>

    <!-- 4 Charts Grid -->
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-title text-title-md">Income vs Expenses (Jul – Dec)</h3>
          <div class="flex items-center gap-gutter-md font-label text-label-sm">
            <span class="inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"><span class="w-2.5 h-2.5 rounded-sm bg-income-green"></span>${t('income')}</span>
            <span class="inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"><span class="w-2.5 h-2.5 rounded-sm bg-expense-red"></span>${t('expenses')}</span>
          </div>
        </div>
        ${renderIncomeExpenseBarChart(series)}
      </article>

      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <h3 class="font-title text-title-md">Monthly Net Balance Trend</h3>
          <span class="font-label text-label-sm text-primary-green dark:text-dark-primary">${m.fyIncome > 0 ? `${m.marginPct}% Margin` : 'No data yet'}</span>
        </div>
        ${renderBalanceLineChart(series)}
      </article>

      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <h3 class="font-title text-title-md">Business-wise Net Profit</h3>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">${formatINR(m.monthProfit)} Total</span>
        </div>
        <div class="flex flex-col gap-gutter-md py-1">
          ${profitList
            .map((p) => {
              const share = m.monthProfit !== 0 ? ((p.val / totalProfit) * 100).toFixed(1) : '0.0';
              const barW = p.val > 0 ? Math.max(4, Math.round((p.val / maxProfit) * 100)) : 0;
              return `<div class="flex flex-col gap-1">
                <div class="flex justify-between font-body text-body-md"><span class="font-semibold">${escapeHtml(p.name)}</span><span class="tabular-nums font-semibold text-primary-green dark:text-dark-primary">${formatINR(p.val)} (${share}%)</span></div>
                <div class="w-full h-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high overflow-hidden"><div class="h-full ${p.color} rounded-full transition-all duration-300" style="width:${barW}%"></div></div>
              </div>`;
            })
            .join('')}
        </div>
      </article>

      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <h3 class="font-title text-title-md">Expense Category Breakdown</h3>
          <span class="font-label text-label-sm text-expense-red dark:text-dark-error tabular-nums">${formatINR(m.monthExpense)}</span>
        </div>
        <div class="flex flex-wrap items-center justify-around gap-gutter-md">
          ${renderDonutSVG(expenseSegments, formatINR(m.monthExpense), 'Expenses')}
          <div class="flex flex-col gap-2 font-body text-body-md">
            ${expenseSegments
              .map((seg) => {
                const pct = Math.round((seg.value / (m.monthExpense || 1)) * 100);
                return `<div class="flex items-center justify-between gap-gutter-lg">
                  <span class="inline-flex items-center gap-2"><span class="w-3 h-3 rounded-sm" style="background:${seg.color}"></span>${escapeHtml(seg.label)}</span>
                  <span class="tabular-nums font-semibold">${pct}%</span>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </article>
    </section>

    <!-- Recent Transactions + Pending Payments -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
      <div class="lg:col-span-8 fl-card rounded-md overflow-hidden">
        <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 class="font-title text-title-md">${t('recent_tx')}</h2>
          <a href="#history" class="font-label text-label-lg text-primary-green dark:text-dark-primary hover:underline">${t('view_all')}</a>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th class="px-gutter-md py-3 font-label text-label-sm uppercase tracking-wider">${t('th_date')}</th>
                <th class="px-gutter-md py-3 font-label text-label-sm uppercase tracking-wider">${t('th_business')}</th>
                <th class="px-gutter-md py-3 font-label text-label-sm uppercase tracking-wider">${t('th_desc')}</th>
                <th class="px-gutter-md py-3 font-label text-label-sm uppercase tracking-wider">${t('th_method')}</th>
                <th class="px-gutter-md py-3 font-label text-label-sm uppercase tracking-wider text-right">${t('th_amount')}</th>
                <th class="px-gutter-md py-3 font-label text-label-sm uppercase tracking-wider text-right no-print">${t('th_action')}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              ${
                recentTx.length
                  ? recentTx
                      .map(
                        (tx) => `<tr class="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/40">
                          <td class="px-gutter-md py-3 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">${escapeHtml(tx.displayDate)}</td>
                          <td class="px-gutter-md py-3 text-body-md font-semibold whitespace-nowrap">${businessLabel(tx.business, state.lang)}</td>
                          <td class="px-gutter-md py-3 text-body-md">${escapeHtml(tx.description)}</td>
                          <td class="px-gutter-md py-3 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">${escapeHtml(tx.method)}</td>
                          <td class="px-gutter-md py-3 text-body-md font-semibold text-right tabular-nums whitespace-nowrap ${
                            tx.type === 'income' ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'
                          }">${formatINR(tx.type === 'income' ? tx.amount : -tx.amount, true)}</td>
                          <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                            <div class="inline-flex items-center gap-0.5">
                              <button type="button" onclick="editTransaction('${tx.id}')" aria-label="Edit ${escapeHtml(tx.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                                <span class="material-symbols-outlined text-[18px]">edit</span>
                              </button>
                              <button type="button" onclick="deleteTransaction('${tx.id}')" aria-label="Delete ${escapeHtml(tx.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                                <span class="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>`
                      )
                      .join('')
                  : `<tr><td colspan="6" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No transactions yet. Click <strong>Add Transaction</strong> to start recording.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      <aside class="lg:col-span-4 fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <h2 class="font-title text-title-md">${t('pending_payments')}</h2>
          <span class="px-2.5 py-0.5 rounded-full ${
            pendingDueCount > 0 ? 'bg-warning-container text-on-warning-container' : 'bg-primary-container text-on-primary-container'
          } font-label text-label-sm">${pendingDueCount > 0 ? `${pendingDueCount} ${t('due_label')}` : '0 Due'}</span>
        </div>
        <div class="flex flex-col gap-gutter-sm">
          ${state.pendingPayments.length ? state.pendingPayments
            .map(
              (p) => `<div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <p class="font-label text-label-lg truncate ${p.paid ? 'line-through opacity-60' : ''}">${escapeHtml(p.party)}</p>
                  <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(p.note)}</p>
                </div>
                <div class="flex flex-col items-end gap-1 shrink-0">
                  <span class="font-headline text-title-md tabular-nums ${
                    p.paid
                      ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through'
                      : p.type === 'receivable'
                      ? 'text-primary-green dark:text-dark-primary'
                      : 'text-expense-red dark:text-dark-error'
                  }">${formatINR(p.type === 'payable' ? -p.amount : p.amount)}</span>
                  <div class="flex items-center gap-1 no-print">
                    ${
                      p.paid
                        ? `<span class="text-[11px] font-semibold text-primary-green dark:text-dark-primary">Settled</span>`
                        : `<button type="button" onclick="settlePayment('${p.id}')" class="text-[11px] font-label px-2 py-0.5 rounded bg-primary-container text-on-primary-container hover:opacity-80 cursor-pointer">${t('mark_paid')}</button>`
                    }
                    <button type="button" onclick="openPendingPaymentModal('${p.id}')" aria-label="Edit ${escapeHtml(p.party)}" title="Edit" class="p-1 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                      <span class="material-symbols-outlined text-[16px]">edit</span>
                    </button>
                    <button type="button" onclick="deletePendingPayment('${p.id}')" aria-label="Delete ${escapeHtml(p.party)}" title="Delete" class="p-1 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                      <span class="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>`
            )
            .join('') : `<p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-4 text-center">No pending payments.</p>`}
        </div>
      </aside>
    </section>
  `;
}

/* ==================== HOME MANAGEMENT ==================== */
function renderHome() {
  const m = computeMetrics();
  const hv = m.ventures.home;
  const surplusPct = hv.income > 0 ? ((hv.profit / hv.income) * 100).toFixed(1) : '0.0';
  const homeTx = state.transactions.filter((tx) => tx.business === 'home');

  const incCats = { ...state.homeCategories.income };
  const expCats = { ...state.homeCategories.expenses };
  homeTx.filter((t) => t.isUserAdded).forEach((tx) => {
    if (tx.type === 'income') incCats[tx.category] = (incCats[tx.category] || 0) + Number(tx.amount);
    else expCats[tx.category] = (expCats[tx.category] || 0) + Number(tx.amount);
  });

  const donutSegs = [
    { label: 'Grocery', value: expCats.Grocery || 0, color: '#15803D' },
    { label: 'Education', value: expCats.Education || 0, color: '#0284C7' },
    { label: 'Maint. & Bills', value: (expCats['House Maint.'] || 0) + (expCats.Electricity || 0) + (expCats.Water || 0), color: '#D97706' },
    { label: 'Medical & Travel', value: (expCats.Medical || 0) + (expCats.Travel || 0) + (expCats['Other Expenses'] || 0), color: '#DC2626' },
  ];

  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('home_title')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('home_sub')}</p>
      </div>
      <div class="flex items-center gap-gutter-sm no-print">
        <button type="button" onclick="openTxModal({business:'home',type:'income'})" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">add</span><span>${t('btn_add_income')}</span>
        </button>
        <button type="button" onclick="openTxModal({business:'home',type:'expense'})" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">remove</span><span>${t('btn_add_expense')}</span>
        </button>
      </div>
    </div>

    <section class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-2">
        <div class="flex items-center justify-between"><span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly Income</span><span class="w-9 h-9 rounded bg-primary-container text-primary-green inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">account_balance</span></span></div>
        <p class="font-headline text-headline-lg text-primary-green dark:text-dark-primary tabular-nums">${formatINR(hv.income)}</p>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Salary, Rent &amp; Other Income</p>
      </article>
      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-2">
        <div class="flex items-center justify-between"><span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly Expenses</span><span class="w-9 h-9 rounded bg-expense-container text-expense-red inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">shopping_cart</span></span></div>
        <p class="font-headline text-headline-lg text-expense-red dark:text-dark-error tabular-nums">${formatINR(hv.expenses)}</p>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Across ${Object.keys(expCats).length} household categories</p>
      </article>
      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-2">
        <div class="flex items-center justify-between"><span class="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Household Balance</span><span class="w-9 h-9 rounded bg-primary-container text-dark-green inline-flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">account_balance_wallet</span></span></div>
        <p class="font-headline text-headline-lg tabular-nums">${formatINR(hv.profit)}</p>
        <p class="font-body text-body-md text-primary-green dark:text-dark-primary">${surplusPct}% monthly surplus</p>
      </article>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
      <div class="lg:col-span-7 flex flex-col gap-gutter-md">
        <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 class="font-title text-title-md">${t('income_categories')}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            ${Object.entries(incCats)
              .map(
                ([cat, val]) => `<div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                  <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(cat)}</p>
                  <p class="font-headline text-title-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(val)}</p>
                </div>`
              )
              .join('')}
          </div>
        </article>
        <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 class="font-title text-title-md">${t('expense_categories')}</h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
            ${Object.entries(expCats)
              .map(
                ([cat, val]) => `<div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                  <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">${escapeHtml(cat)}</p>
                  <p class="font-headline text-title-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(val)}</p>
                </div>`
              )
              .join('')}
          </div>
        </article>
      </div>

      <article class="lg:col-span-5 fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between">
          <h2 class="font-title text-title-md">Expense Category Chart</h2>
          <span class="font-label text-label-sm text-expense-red dark:text-dark-error tabular-nums">${formatINR(hv.expenses)}</span>
        </div>
        <div class="flex flex-col items-center gap-gutter-md">
          ${renderDonutSVG(donutSegs, formatINR(hv.expenses), 'Expenses', 164)}
          <div class="w-full grid grid-cols-2 gap-2 font-body text-body-md">
            ${donutSegs
              .map((s) => `<div class="flex items-center gap-2"><span class="w-3 h-3 rounded-sm shrink-0" style="background:${s.color}"></span><span class="truncate">${escapeHtml(s.label)} (${hv.expenses > 0 ? Math.round((s.value / hv.expenses) * 100) : 0}%)</span></div>`)
              .join('')}
          </div>
        </div>
      </article>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Recent Household Transactions</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_date')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_category')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_desc')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_method')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('th_amount')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${homeTx.length ? homeTx
              .map(
                (tx) => `<tr>
                  <td class="px-gutter-md py-3 tabular-nums whitespace-nowrap">${escapeHtml(tx.displayDate)}</td>
                  <td class="px-gutter-md py-3 font-semibold">${escapeHtml(tx.category)}</td>
                  <td class="px-gutter-md py-3">${escapeHtml(tx.description)}</td>
                  <td class="px-gutter-md py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(tx.method)}</td>
                  <td class="px-gutter-md py-3 font-semibold text-right tabular-nums ${
                    tx.type === 'income' ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'
                  }">${formatINR(tx.type === 'income' ? tx.amount : -tx.amount, true)}</td>
                  <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                    <div class="inline-flex items-center gap-0.5">
                      <button type="button" onclick="editTransaction('${tx.id}')" aria-label="Edit ${escapeHtml(tx.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button type="button" onclick="deleteTransaction('${tx.id}')" aria-label="Delete ${escapeHtml(tx.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>`
              )
              .join('') : `<tr><td colspan="6" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No household transactions yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==================== ANIMALS MANAGEMENT ==================== */
function renderAnimals() {
  const m = computeMetrics();
  const av = m.ventures.animals;
  const totalAnimals = state.animals.reduce((s, a) => s + Number(a.qty), 0);
  const dailyMilk = state.animals.reduce((s, a) => s + Number(a.dailyMilk), 0);
  const dailySales = state.animals.reduce((s, a) => s + Number(a.salesQty), 0);
  const cows = state.animals.filter((a) => a.type === 'Cow');
  const goats = state.animals.filter((a) => a.type === 'Goat');
  const cowCount = cows.reduce((s, a) => s + Number(a.qty), 0);
  const goatCount = goats.reduce((s, a) => s + Number(a.qty), 0);
  const cowMilk = cows.reduce((s, a) => s + Number(a.dailyMilk), 0);
  const cowSold = cows.reduce((s, a) => s + Number(a.salesQty), 0);
  const goatMilk = goats.reduce((s, a) => s + Number(a.dailyMilk), 0);
  const goatSold = goats.reduce((s, a) => s + Number(a.salesQty), 0);

  const animalTx = state.transactions.filter((tx) => tx.business === 'animals');
  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('animals_title')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('animals_sub')}</p>
      </div>
      <div class="flex flex-wrap items-center gap-gutter-sm no-print">
        <button type="button" onclick="openAnimalIncomeModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">add</span><span>${t('btn_add_income')}</span>
        </button>
        <button type="button" onclick="openAnimalExpenseModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">remove</span><span>${t('btn_add_expense')}</span>
        </button>
        <button type="button" onclick="openAnimalModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px] text-primary-green dark:text-dark-primary">pets</span><span>${t('btn_add_animal')}</span>
        </button>
      </div>
    </div>

    <section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Animals</p><p class="font-headline text-headline-md tabular-nums mt-1">${totalAnimals}</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Daily Milk Prod.</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${dailyMilk} L</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Daily Milk Sales</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${dailySales} L</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly Income</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(av.income)}</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly Expenses</p><p class="font-headline text-headline-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(av.expenses)}</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('net_profit')}</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(av.profit)}</p></div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
      <div class="lg:col-span-5 flex flex-col gap-gutter-md">
        <article class="fl-card rounded-md p-gutter-md flex items-center gap-gutter-md">
          <img src="./assets/images/animals_dairy.jpg" alt="Dairy cows and goats" class="w-28 h-20 object-cover rounded shrink-0">
          <div class="flex flex-col gap-1">
            <span class="font-title text-title-md">Livestock Summary</span>
            <span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${cowCount} Cows • ${goatCount} Goats</span>
          </div>
        </article>
        <div class="grid grid-cols-2 gap-gutter-md flex-1">
          <article class="fl-card rounded-md p-gutter-md flex flex-col justify-between">
            <div class="flex items-center justify-between"><span class="font-title text-title-md">Cows (பசு)</span><span class="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">${cowCount}</span></div>
            <div class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1 mt-2">
              <div class="flex justify-between"><span>Daily Milk</span><span class="font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">${cowMilk} L</span></div>
              <div class="flex justify-between"><span>Sales Qty</span><span class="font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">${cowSold} L</span></div>
              <div class="flex justify-between"><span>Price / L</span><span class="font-semibold text-primary-green dark:text-dark-primary tabular-nums">₹55</span></div>
            </div>
          </article>
          <article class="fl-card rounded-md p-gutter-md flex flex-col justify-between">
            <div class="flex items-center justify-between"><span class="font-title text-title-md">Goats (ஆடு)</span><span class="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">${goatCount}</span></div>
            <div class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1 mt-2">
              <div class="flex justify-between"><span>Daily Milk</span><span class="font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">${goatMilk} L</span></div>
              <div class="flex justify-between"><span>Sales Qty</span><span class="font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">${goatSold} L</span></div>
              <div class="flex justify-between"><span>Price / L</span><span class="font-semibold text-primary-green dark:text-dark-primary tabular-nums">₹80</span></div>
            </div>
          </article>
        </div>
      </div>

      <article class="lg:col-span-7 fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div class="flex items-center justify-between">
          <h2 class="font-title text-title-md">7-Day Milk Production &amp; Sales (Litres)</h2>
          <span class="font-label text-label-sm text-primary-green dark:text-dark-primary">Avg ${Math.round(state.milkWeek.reduce((s, d) => s + d.prod, 0) / state.milkWeek.length)} L/day</span>
        </div>
        <svg viewBox="0 0 500 170" class="w-full h-44" role="img" aria-label="7-day milk production chart">
          <line x1="30" y1="140" x2="480" y2="140" stroke="#E2E8F0" class="chart-grid" stroke-width="1"/>
          <line x1="30" y1="90" x2="480" y2="90" stroke="#E2E8F0" class="chart-grid" stroke-dasharray="3 3"/>
          <line x1="30" y1="40" x2="480" y2="40" stroke="#E2E8F0" class="chart-grid" stroke-dasharray="3 3"/>
          ${state.milkWeek
            .map((d, i) => {
              const x = 46 + i * 64;
              const hp = d.prod > 0 ? Math.max(6, d.prod) : 0;
              const hs = d.sold > 0 ? Math.max(6, d.sold) : 0;
              return `${hp > 0 ? `<rect x="${x}" y="${140 - hp}" width="22" height="${hp}" rx="3" fill="#15803D" onmousemove="flShowTip(event,'${d.day} Produced: ${d.prod} L')" onmouseleave="flHideTip()" class="cursor-pointer"/>` : ''}
                ${hs > 0 ? `<rect x="${x + 24}" y="${140 - hs}" width="22" height="${hs}" rx="3" fill="#79DB8D" onmousemove="flShowTip(event,'${d.day} Sold: ${d.sold} L')" onmouseleave="flHideTip()" class="cursor-pointer"/>` : ''}
                <text x="${x + 12}" y="158" fill="#64748B" class="chart-label" font-size="11">${d.day}</text>`;
            })
            .join('')}
        </svg>
      </article>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Animal Records &amp; Daily Yield</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Group / Tag</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Type</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Quantity</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Daily Milk</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Sales Qty</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">Selling Price</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${state.animals.length ? state.animals
              .map(
                (a) => `<tr>
                  <td class="px-gutter-md py-3 font-semibold">${escapeHtml(a.group)}</td>
                  <td class="px-gutter-md py-3">${escapeHtml(a.type)}</td>
                  <td class="px-gutter-md py-3 tabular-nums">${a.qty}</td>
                  <td class="px-gutter-md py-3 tabular-nums">${a.dailyMilk} L</td>
                  <td class="px-gutter-md py-3 tabular-nums">${a.salesQty} L</td>
                  <td class="px-gutter-md py-3 text-primary-green dark:text-dark-primary font-semibold text-right tabular-nums">₹${a.pricePerLitre} / L</td>
                  <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                    <div class="inline-flex items-center gap-0.5">
                      <button type="button" onclick="openAnimalModal('${a.id}')" aria-label="Edit ${escapeHtml(a.group)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button type="button" onclick="deleteAnimal('${a.id}')" aria-label="Delete ${escapeHtml(a.group)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>`
              )
              .join('') : `<tr><td colspan="7" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No animal batches yet. Click <strong>Add Animal</strong> to start.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Animals Income &amp; Expense Entries</h2>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${animalTx.length} entries</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_date')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Type</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Animal</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_category')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Qty / Litres</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_method')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('th_amount')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${animalTx.length ? animalTx.map((tx) => `<tr>
              <td class="px-gutter-md py-3 tabular-nums whitespace-nowrap">${escapeHtml(tx.displayDate)}</td>
              <td class="px-gutter-md py-3"><span class="px-2 py-0.5 rounded-full font-label text-label-sm ${tx.type === 'income' ? 'bg-primary-container text-on-primary-container' : 'bg-expense-container text-expense-red'}">${tx.type === 'income' ? 'Income' : 'Expense'}</span></td>
              <td class="px-gutter-md py-3 font-semibold">${escapeHtml(tx.animal || '—')}</td>
              <td class="px-gutter-md py-3">${escapeHtml(tx.category)}</td>
              <td class="px-gutter-md py-3 tabular-nums">${tx.litres ? `${tx.litres} L` : tx.quantity ? `${tx.quantity}` : '—'}</td>
              <td class="px-gutter-md py-3">${escapeHtml(tx.method)}</td>
              <td class="px-gutter-md py-3 font-semibold text-right tabular-nums ${tx.type === 'income' ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'}">${formatINR(tx.type === 'income' ? tx.amount : -tx.amount, true)}</td>
              <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                <div class="inline-flex items-center gap-0.5">
                  <button type="button" onclick="editTransaction('${tx.id}')" aria-label="Edit ${escapeHtml(tx.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer"><span class="material-symbols-outlined text-[18px]">edit</span></button>
                  <button type="button" onclick="deleteTransaction('${tx.id}')" aria-label="Delete ${escapeHtml(tx.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer"><span class="material-symbols-outlined text-[18px]">delete</span></button>
                </div>
              </td>
            </tr>`).join('') : `<tr><td colspan="8" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No income or expense entries yet. Click <strong>Add Income</strong> or <strong>Add Expense</strong>.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==================== AGRICULTURE MANAGEMENT ==================== */
function renderAgriculture() {
  const m = computeMetrics();
  const agv = m.ventures.agriculture;
  const agriTx = state.transactions.filter((tx) => tx.business === 'agriculture');
  const seedsFertTotal = agriTx
    .filter((tx) => tx.type === 'expense' && /seed|fertilizer|pesticide/i.test(tx.category))
    .reduce((s, x) => s + Number(x.amount), 0);
  const labourTotal = agriTx
    .filter((tx) => tx.type === 'expense' && /labour|labor/i.test(tx.category))
    .reduce((s, x) => s + Number(x.amount), 0);
  const totalAcres = state.crops.reduce((s, c) => s + Number(c.acres), 0);
  const totalTons = state.crops.reduce((s, c) => s + Number(c.production), 0);
  const maxCropProfit = Math.max(...state.crops.map((c) => c.profit), 1);

  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('agri_title')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('agri_sub')}</p>
      </div>
      <div class="flex flex-wrap items-center gap-gutter-sm no-print">
        <button type="button" onclick="openAgriIncomeModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">add</span><span>${t('btn_add_income')}</span>
        </button>
        <button type="button" onclick="openAgriExpenseModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">remove</span><span>${t('btn_add_expense')}</span>
        </button>
        <button type="button" onclick="openCropModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px] text-primary-green dark:text-dark-primary">eco</span><span>${t('btn_add_crop')}</span>
        </button>
      </div>
    </div>

    <section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Land</p><p class="font-headline text-headline-md tabular-nums mt-1">${totalAcres.toFixed(1)} Acres</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Active Crops</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${state.crops.length}</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Production</p><p class="font-headline text-headline-md tabular-nums mt-1">${totalTons.toFixed(1)} Tons</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Agri. Income</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(agv.income)}</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Agri. Expenses</p><p class="font-headline text-headline-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(agv.expenses)}</p></div>
      <div class="fl-card rounded-md p-gutter-md"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('net_profit')}</p><p class="font-headline text-headline-md text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(agv.profit)}</p></div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
      <div class="lg:col-span-5 flex flex-col gap-gutter-md">
        <article class="fl-card rounded-md p-gutter-md flex items-center gap-gutter-md">
          <img src="./assets/images/agriculture_crops.jpg" alt="Green paddy and sugarcane fields" class="w-28 h-20 object-cover rounded shrink-0">
          <div>
            <p class="font-title text-title-md">Farmland Overview</p>
            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${state.crops.length ? `${state.crops.length} active crops across ${totalAcres.toFixed(1)} acres` : 'No crops added yet'}</p>
          </div>
        </article>
        <article class="fl-card rounded-md p-gutter-md flex-1 flex flex-col justify-between gap-gutter-sm">
          <h2 class="font-title text-title-md">Agricultural Expense Breakdown</h2>
          <div class="grid grid-cols-2 gap-gutter-sm">
            <div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Seeds &amp; Fertilizer</p><p class="font-headline text-title-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(seedsFertTotal)}</p></div>
            <div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Labour Expenses</p><p class="font-headline text-title-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(labourTotal)}</p></div>
          </div>
        </article>
      </div>

      <article class="lg:col-span-7 fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div class="flex items-center justify-between">
          <h2 class="font-title text-title-md">Crop-wise Net Profit</h2>
          <span class="font-label text-label-sm text-primary-green dark:text-dark-primary tabular-nums">${formatINR(state.crops.reduce((s, c) => s + Number(c.profit), 0))} Total</span>
        </div>
        <div class="flex flex-col gap-gutter-md">
          ${state.crops.length ? state.crops
            .map((c, idx) => {
              const cols = ['bg-primary-green', 'bg-income-green', 'bg-dark-green', 'bg-info'];
              const w = Math.max(8, Math.round((c.profit / maxCropProfit) * 100));
              return `<div>
                <div class="flex justify-between text-body-md mb-1"><span class="font-semibold">${escapeHtml(c.name)} — ${c.acres} Acres</span><span class="tabular-nums font-semibold text-primary-green dark:text-dark-primary">${formatINR(c.profit)}</span></div>
                <div class="w-full h-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high"><div class="h-full ${cols[idx % cols.length]} rounded-full" style="width:${w}%"></div></div>
              </div>`;
            })
            .join('') : `<p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">No crop profit data yet.</p>`}
        </div>
      </article>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Crop &amp; Harvest Records</h2>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Click status to toggle</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Crop Name</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Land Details</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Season</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Production</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Harvest Status</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('net_profit')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${state.crops.length ? state.crops
              .map(
                (c) => `<tr>
                  <td class="px-gutter-md py-3 font-semibold">${escapeHtml(c.name)}</td>
                  <td class="px-gutter-md py-3">${escapeHtml(c.land)}</td>
                  <td class="px-gutter-md py-3">${escapeHtml(c.season)}</td>
                  <td class="px-gutter-md py-3 tabular-nums">${c.production} Tons</td>
                  <td class="px-gutter-md py-3">
                    <button type="button" onclick="toggleCropStatus('${c.id}')" class="px-2.5 py-0.5 rounded-full font-label text-label-sm cursor-pointer ${
                      c.status === 'Harvested' ? 'bg-primary-container text-on-primary-container' : 'bg-warning-container text-on-warning-container'
                    }">${escapeHtml(c.status)}</button>
                  </td>
                  <td class="px-gutter-md py-3 font-semibold text-primary-green dark:text-dark-primary text-right tabular-nums">${formatINR(c.profit, true)}</td>
                  <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                    <div class="inline-flex items-center gap-0.5">
                      <button type="button" onclick="openCropModal('${c.id}')" aria-label="Edit ${escapeHtml(c.name)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button type="button" onclick="deleteCrop('${c.id}')" aria-label="Delete ${escapeHtml(c.name)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>`
              )
              .join('') : `<tr><td colspan="7" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No crop records yet. Click <strong>Add Crop</strong> to begin.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Agriculture Income &amp; Expense Entries</h2>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${agriTx.length} entries</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_date')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Type</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Crop / Expense Type</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Qty</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Price</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_method')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('th_amount')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${agriTx.length ? agriTx.map((tx) => `<tr>
              <td class="px-gutter-md py-3 tabular-nums whitespace-nowrap">${escapeHtml(tx.displayDate)}</td>
              <td class="px-gutter-md py-3"><span class="px-2 py-0.5 rounded-full font-label text-label-sm ${tx.type === 'income' ? 'bg-primary-container text-on-primary-container' : 'bg-expense-container text-expense-red'}">${tx.type === 'income' ? 'Income' : 'Expense'}</span></td>
              <td class="px-gutter-md py-3 font-semibold">${escapeHtml(tx.cropName || tx.category)}</td>
              <td class="px-gutter-md py-3 tabular-nums">${tx.quantity != null && tx.quantity !== '' ? escapeHtml(tx.quantity) : '—'}</td>
              <td class="px-gutter-md py-3 tabular-nums">${tx.unitPrice ? formatINR(tx.unitPrice) : '—'}</td>
              <td class="px-gutter-md py-3">${escapeHtml(tx.method)}</td>
              <td class="px-gutter-md py-3 font-semibold text-right tabular-nums ${tx.type === 'income' ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'}">${formatINR(tx.type === 'income' ? tx.amount : -tx.amount, true)}</td>
              <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                <div class="inline-flex items-center gap-0.5">
                  <button type="button" onclick="editTransaction('${tx.id}')" aria-label="Edit ${escapeHtml(tx.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer"><span class="material-symbols-outlined text-[18px]">edit</span></button>
                  <button type="button" onclick="deleteTransaction('${tx.id}')" aria-label="Delete ${escapeHtml(tx.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer"><span class="material-symbols-outlined text-[18px]">delete</span></button>
                </div>
              </td>
            </tr>`).join('') : `<tr><td colspan="8" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No agriculture income or expense entries yet. Click <strong>Add Income</strong> or <strong>Add Expense</strong>.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==================== POWER LOOM MANAGEMENT ==================== */
function renderPowerLoom() {
  const m = computeMetrics();
  const lv = m.ventures['power-loom'];
  const loomTx = state.transactions.filter((tx) => tx.business === 'power-loom');
  const salaryTotal = loomTx
    .filter((tx) => tx.isSalary || tx.category === 'Salary')
    .reduce((s, x) => s + Number(x.amount), 0);
  const elecTotal = loomTx
    .filter((tx) => tx.type === 'expense' && /electricity|eb/i.test(tx.category))
    .reduce((s, x) => s + Number(x.amount), 0);
  const maintTotal = loomTx
    .filter((tx) => tx.type === 'expense' && /maint|repair/i.test(tx.category))
    .reduce((s, x) => s + Number(x.amount), 0);
  const yarnQtyTotal = loomTx
    .filter((tx) => tx.type === 'expense' && /yarn/i.test(tx.category))
    .reduce((s, x) => s + Number(x.quantity || 0), 0);
  const pendingOrdersAmt = state.loomOrders.filter((o) => o.status === 'Pending').reduce((s, o) => s + Number(o.amount), 0);
  const metersFromOrders = state.loomOrders.reduce((s, o) => s + Number(o.meters || 0), 0);
  const metersFromIncome = loomTx.filter((tx) => tx.type === 'income' && !tx.isOrderSettlement).reduce((s, tx) => s + Number(tx.quantity || 0), 0);
  const totalMeters = metersFromOrders + metersFromIncome;
  const maxMeters = Math.max(...state.monthlySeries.map((s) => s.loomMeters), totalMeters, 12000);

  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('loom_title')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('loom_sub')}</p>
      </div>
      <div class="flex flex-wrap items-center gap-gutter-sm no-print">
        <button type="button" onclick="openLoomIncomeModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">add</span><span>${t('btn_add_income')}</span>
        </button>
        <button type="button" onclick="openLoomExpenseModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">remove</span><span>${t('btn_add_expense')}</span>
        </button>
        <button type="button" onclick="openLoomSalaryModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-warning text-white font-label text-label-lg hover:opacity-90 cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">badge</span><span>Add Salary</span>
        </button>
        <button type="button" onclick="openLoomModal()" class="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px] text-primary-green dark:text-dark-primary">inventory_2</span><span>Add Order</span>
        </button>
      </div>
    </div>

    <section class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-sm">
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Daily Prod.</p><p class="font-headline text-title-lg tabular-nums mt-1">${state.loomStats.dailyProd} m</p></div>
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Monthly Prod.</p><p class="font-headline text-title-lg tabular-nums mt-1">${new Intl.NumberFormat('en-IN').format(totalMeters)} m</p></div>
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Cloth</p><p class="font-headline text-title-lg text-primary-green dark:text-dark-primary tabular-nums mt-1">${new Intl.NumberFormat('en-IN').format(totalMeters)} m</p></div>
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Sales</p><p class="font-headline text-title-lg text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(lv.income)}</p></div>
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Prod. Expenses</p><p class="font-headline text-title-lg text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(lv.expenses)}</p></div>
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${t('net_profit')}</p><p class="font-headline text-title-lg text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(lv.profit)}</p></div>
      <div class="fl-card rounded-md p-3"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pending Pay</p><p class="font-headline text-title-lg text-warning tabular-nums mt-1">${formatINR(pendingOrdersAmt)}</p></div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
      <article class="lg:col-span-5 fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <h2 class="font-title text-title-md">Yarn &amp; Operating Expenses</h2>
        <div class="grid grid-cols-2 gap-gutter-sm">
          <div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Yarn Qty</p><p class="font-headline text-title-md tabular-nums mt-1">${new Intl.NumberFormat('en-IN').format(yarnQtyTotal)}</p></div>
          <div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Electricity</p><p class="font-headline text-title-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(elecTotal)}</p></div>
          <div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Salary Paid</p><p class="font-headline text-title-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(salaryTotal)}</p></div>
          <div class="p-3 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Machine Maint.</p><p class="font-headline text-title-md text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(maintTotal)}</p></div>
        </div>
      </article>

      <article class="lg:col-span-7 fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div class="flex items-center justify-between">
          <h2 class="font-title text-title-md">Monthly Cloth Production (Metres)</h2>
          <span class="font-label text-label-sm text-primary-green dark:text-dark-primary">${state.loomStats.activeLooms} Active Looms</span>
        </div>
        <svg viewBox="0 0 500 160" class="w-full h-40" role="img" aria-label="Monthly cloth production chart">
          <line x1="36" y1="130" x2="480" y2="130" stroke="#E2E8F0" class="chart-grid" stroke-width="1"/>
          <line x1="36" y1="80" x2="480" y2="80" stroke="#E2E8F0" class="chart-grid" stroke-dasharray="3 3"/>
          <line x1="36" y1="30" x2="480" y2="30" stroke="#E2E8F0" class="chart-grid" stroke-dasharray="3 3"/>
          ${state.monthlySeries
            .map((d, i) => {
              const x = 52 + i * 70;
              const h = d.loomMeters > 0 ? Math.max(8, Math.round((d.loomMeters / maxMeters) * 102)) : 0;
              const last = i === state.monthlySeries.length - 1;
              return `${h > 0 ? `<rect x="${x}" y="${130 - h}" width="36" height="${h}" rx="4" fill="${last ? '#15803D' : '#16A34A'}"
                onmousemove="flShowTip(event,'${d.month}: ${new Intl.NumberFormat('en-IN').format(d.loomMeters)} m')" onmouseleave="flHideTip()" class="cursor-pointer"/>` : ''}
                <text x="${x + 8}" y="148" fill="${last ? '#1E293B' : '#64748B'}" class="${last ? 'chart-label-strong' : 'chart-label'}" font-size="11" ${last ? 'font-weight="600"' : ''}>${d.month}</text>`;
            })
            .join('')}
        </svg>
      </article>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Customer Orders</h2>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${state.loomOrders.length} orders</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Order ID</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Customer</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Cloth Metres</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Status</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('th_amount')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${state.loomOrders.length ? state.loomOrders
              .map(
                (o) => `<tr>
                  <td class="px-gutter-md py-3 font-mono text-mono-md">${escapeHtml(o.id)}</td>
                  <td class="px-gutter-md py-3 font-semibold">${escapeHtml(o.customer)}</td>
                  <td class="px-gutter-md py-3 tabular-nums">${new Intl.NumberFormat('en-IN').format(o.meters)} m</td>
                  <td class="px-gutter-md py-3"><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    o.status === 'Paid' ? 'bg-primary-container text-on-primary-container' : 'bg-warning-container text-on-warning-container'
                  }">${escapeHtml(o.status)}</span></td>
                  <td class="px-gutter-md py-3 font-semibold text-right tabular-nums ${
                    o.status === 'Paid' ? 'text-primary-green dark:text-dark-primary' : 'text-warning'
                  }">${formatINR(o.amount)}</td>
                  <td class="px-gutter-md py-3 text-right no-print">
                    <div class="inline-flex items-center gap-1.5">
                      ${
                        o.status === 'Pending'
                          ? `<button type="button" onclick="markOrderPaid('${o.id}')" class="text-label-sm font-label px-2.5 py-1 rounded bg-primary-container text-on-primary-container hover:opacity-80 cursor-pointer">${t('mark_paid')}</button>`
                          : ''
                      }
                      <button type="button" onclick="openLoomModal('${o.id}')" aria-label="Edit ${escapeHtml(o.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button type="button" onclick="deleteLoomOrder('${o.id}')" aria-label="Delete ${escapeHtml(o.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>`
              )
              .join('') : `<tr><td colspan="6" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No customer orders yet. Click <strong>Add Order</strong> to add one.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <h2 class="font-title text-title-md">Power Loom Income, Expense &amp; Salary Entries</h2>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Salary deducted from net income • ${loomTx.length} entries</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_date')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Type</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Loom No.</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Name / Expense</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Qty</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Price</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_method')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('th_amount')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${loomTx.length ? loomTx.map((tx) => {
              const badgeCls = tx.isSalary || tx.category === 'Salary'
                ? 'bg-warning-container text-on-warning-container'
                : tx.type === 'income'
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-expense-container text-expense-red';
              const badgeText = tx.isSalary || tx.category === 'Salary' ? 'Salary' : (tx.type === 'income' ? 'Income' : 'Expense');
              return `<tr>
                <td class="px-gutter-md py-3 tabular-nums whitespace-nowrap">${escapeHtml(tx.displayDate)}</td>
                <td class="px-gutter-md py-3"><span class="px-2 py-0.5 rounded-full font-label text-label-sm ${badgeCls}">${badgeText}</span></td>
                <td class="px-gutter-md py-3 font-mono text-mono-md">${escapeHtml(tx.loomNo || '—')}</td>
                <td class="px-gutter-md py-3 font-semibold">${escapeHtml(tx.workerName || tx.category)}</td>
                <td class="px-gutter-md py-3 tabular-nums">${tx.quantity != null && tx.quantity !== '' ? escapeHtml(tx.quantity) : '—'}</td>
                <td class="px-gutter-md py-3 tabular-nums">${tx.unitPrice ? formatINR(tx.unitPrice) : '—'}</td>
                <td class="px-gutter-md py-3">${escapeHtml(tx.method)}</td>
                <td class="px-gutter-md py-3 font-semibold text-right tabular-nums ${tx.type === 'income' ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'}">${formatINR(tx.type === 'income' ? tx.amount : -tx.amount, true)}</td>
                <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                  <div class="inline-flex items-center gap-0.5">
                    <button type="button" onclick="editTransaction('${tx.id}')" aria-label="Edit ${escapeHtml(tx.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer"><span class="material-symbols-outlined text-[18px]">edit</span></button>
                    <button type="button" onclick="deleteTransaction('${tx.id}')" aria-label="Delete ${escapeHtml(tx.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer"><span class="material-symbols-outlined text-[18px]">delete</span></button>
                  </div>
                </td>
              </tr>`;
            }).join('') : `<tr><td colspan="9" class="px-gutter-md py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No power loom entries yet. Click <strong>Add Income</strong>, <strong>Add Expense</strong>, or <strong>Add Salary</strong>.</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==================== TRANSACTION HISTORY ==================== */
function renderHistory() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = state.transactions.filter((tx) => {
    if (historyFilters.business !== 'all' && tx.business !== historyFilters.business) return false;
    if (historyFilters.type !== 'all' && tx.type !== historyFilters.type) return false;
    if (historyFilters.method !== 'all' && tx.method !== historyFilters.method) return false;
    if (q && !`${tx.id} ${tx.business} ${tx.category} ${tx.description} ${tx.method}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const sumIn = filtered.filter((x) => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0);
  const sumOut = filtered.filter((x) => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0);

  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('nav_history')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Filter, search, edit, delete, or export every family ledger entry</p>
      </div>
      <div class="flex flex-wrap items-center gap-gutter-sm no-print">
        <button type="button" onclick="openTxModal()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">add</span><span>${t('btn_add_tx')}</span>
        </button>
        <button type="button" onclick="handleExport()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">download</span><span>Export CSV</span>
        </button>
      </div>
    </div>

    <section class="fl-card rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <select onchange="historyFilters.business=this.value;render()" aria-label="Filter by business" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-md px-3 py-2 focus:border-primary-green focus:ring-1 focus:ring-primary-green">
          <option value="all" ${historyFilters.business === 'all' ? 'selected' : ''}>All Businesses</option>
          <option value="home" ${historyFilters.business === 'home' ? 'selected' : ''}>Home</option>
          <option value="animals" ${historyFilters.business === 'animals' ? 'selected' : ''}>Animals</option>
          <option value="agriculture" ${historyFilters.business === 'agriculture' ? 'selected' : ''}>Agriculture</option>
          <option value="power-loom" ${historyFilters.business === 'power-loom' ? 'selected' : ''}>Power Loom</option>
        </select>
        <select onchange="historyFilters.type=this.value;render()" aria-label="Filter by type" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-md px-3 py-2 focus:border-primary-green focus:ring-1 focus:ring-primary-green">
          <option value="all" ${historyFilters.type === 'all' ? 'selected' : ''}>All Types</option>
          <option value="income" ${historyFilters.type === 'income' ? 'selected' : ''}>Income</option>
          <option value="expense" ${historyFilters.type === 'expense' ? 'selected' : ''}>Expense</option>
        </select>
        <select onchange="historyFilters.method=this.value;render()" aria-label="Filter by payment method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-md px-3 py-2 focus:border-primary-green focus:ring-1 focus:ring-primary-green">
          <option value="all" ${historyFilters.method === 'all' ? 'selected' : ''}>All Methods</option>
          <option value="Cash" ${historyFilters.method === 'Cash' ? 'selected' : ''}>Cash</option>
          <option value="UPI" ${historyFilters.method === 'UPI' ? 'selected' : ''}>UPI</option>
          <option value="Bank Transfer" ${historyFilters.method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
        </select>
      </div>
      <div class="flex items-center gap-gutter-md text-body-md tabular-nums">
        <span class="text-primary-green dark:text-dark-primary font-semibold">In: ${formatINR(sumIn)}</span>
        <span class="text-expense-red dark:text-dark-error font-semibold">Out: ${formatINR(sumOut)}</span>
        <span class="font-semibold">(${filtered.length})</span>
      </div>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">ID</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_date')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_business')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_category')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_desc')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">${t('th_method')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('th_amount')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right no-print">${t('th_action')}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${
              filtered.length
                ? filtered
                    .map(
                      (tx) => `<tr>
                        <td class="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">${escapeHtml(tx.id)}</td>
                        <td class="px-gutter-md py-3 tabular-nums whitespace-nowrap">${escapeHtml(tx.displayDate)}</td>
                        <td class="px-gutter-md py-3 font-semibold whitespace-nowrap">${businessLabel(tx.business, state.lang)}</td>
                        <td class="px-gutter-md py-3 whitespace-nowrap">${escapeHtml(tx.category)}</td>
                        <td class="px-gutter-md py-3">${escapeHtml(tx.description)}</td>
                        <td class="px-gutter-md py-3 whitespace-nowrap">${escapeHtml(tx.method)}</td>
                        <td class="px-gutter-md py-3 font-semibold text-right tabular-nums whitespace-nowrap ${
                          tx.type === 'income' ? 'text-primary-green dark:text-dark-primary' : 'text-expense-red dark:text-dark-error'
                        }">${formatINR(tx.type === 'income' ? tx.amount : -tx.amount, true)}</td>
                        <td class="px-gutter-md py-3 text-right whitespace-nowrap no-print">
                          <div class="inline-flex items-center gap-0.5">
                            <button type="button" onclick="editTransaction('${tx.id}')" aria-label="Edit ${escapeHtml(tx.id)}" title="Edit" class="p-1.5 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                              <span class="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button type="button" onclick="deleteTransaction('${tx.id}')" aria-label="Delete ${escapeHtml(tx.id)}" title="Delete" class="p-1.5 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                              <span class="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>`
                    )
                    .join('')
                : `<tr><td colspan="8" class="px-gutter-md py-10 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No transactions match your current filters.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==================== REPORTS ==================== */
function renderReports() {
  const m = computeMetrics();
  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('nav_reports')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">FY 2026–27 financial performance summary across all four family ledgers</p>
      </div>
      <div class="flex items-center gap-gutter-sm no-print">
        <button type="button" onclick="window.print()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">print</span><span>Print Report</span>
        </button>
        <button type="button" onclick="handleExport()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span class="material-symbols-outlined text-[18px]">download</span><span>Export CSV</span>
        </button>
      </div>
    </div>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
      <div class="fl-card rounded-md p-gutter-lg"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">FY Total Income</p><p class="font-headline text-headline-lg text-primary-green dark:text-dark-primary tabular-nums mt-1">${formatINR(m.fyIncome)}</p></div>
      <div class="fl-card rounded-md p-gutter-lg"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">FY Total Expenses</p><p class="font-headline text-headline-lg text-expense-red dark:text-dark-error tabular-nums mt-1">${formatINR(m.fyExpense)}</p></div>
      <div class="fl-card rounded-md p-gutter-lg"><p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Net Margin</p><p class="font-headline text-headline-lg tabular-nums mt-1">${m.marginPct}% (${formatINR(m.fyBalance)})</p></div>
    </section>

    <section class="fl-card rounded-md overflow-hidden">
      <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <h2 class="font-title text-title-md">December 2026 Venture Profit &amp; Loss</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase">Venture</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('income')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('expenses')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">${t('net_profit')}</th>
              <th class="px-gutter-md py-3 font-label text-label-sm uppercase text-right">Margin</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${['home', 'animals', 'agriculture', 'power-loom']
              .map((k) => {
                const v = m.ventures[k];
                const mg = v.income > 0 ? ((v.profit / v.income) * 100).toFixed(1) : '0.0';
                return `<tr>
                  <td class="px-gutter-md py-3 font-semibold">${businessLabel(k, state.lang)}</td>
                  <td class="px-gutter-md py-3 text-right tabular-nums text-primary-green dark:text-dark-primary">${formatINR(v.income)}</td>
                  <td class="px-gutter-md py-3 text-right tabular-nums text-expense-red dark:text-dark-error">${formatINR(v.expenses)}</td>
                  <td class="px-gutter-md py-3 text-right tabular-nums font-semibold">${formatINR(v.profit)}</td>
                  <td class="px-gutter-md py-3 text-right tabular-nums">${mg}%</td>
                </tr>`;
              })
              .join('')}
            <tr class="bg-light-surface-container-low/60 dark:bg-dark-surface-container-high/50 font-semibold">
              <td class="px-gutter-md py-3">Total (All Ventures)</td>
              <td class="px-gutter-md py-3 text-right tabular-nums text-primary-green dark:text-dark-primary">${formatINR(m.monthIncome)}</td>
              <td class="px-gutter-md py-3 text-right tabular-nums text-expense-red dark:text-dark-error">${formatINR(m.monthExpense)}</td>
              <td class="px-gutter-md py-3 text-right tabular-nums">${formatINR(m.monthProfit)}</td>
              <td class="px-gutter-md py-3 text-right tabular-nums">${m.monthIncome > 0 ? ((m.monthProfit / m.monthIncome) * 100).toFixed(1) : '0.0'}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==================== SAVINGS ==================== */
function renderSavings() {
  const totalSaved = state.savingsGoals.reduce((s, g) => s + Number(g.saved), 0);
  const totalTarget = state.savingsGoals.reduce((s, g) => s + Number(g.target), 0);
  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('nav_savings')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${formatINR(totalSaved)} saved of ${formatINR(totalTarget)} total family targets</p>
      </div>
      <button type="button" onclick="openGoalModal()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer no-print">
        <span class="material-symbols-outlined text-[18px]">add</span><span>New Goal</span>
      </button>
    </div>

    <section class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
      ${state.savingsGoals.length ? state.savingsGoals
        .map((g) => {
          const pct = Math.min(100, Math.round((g.saved / (g.target || 1)) * 100));
          return `<article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h2 class="font-title text-title-md">${escapeHtml(g.name)}</h2>
                <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Target date: ${escapeHtml(g.due)}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">${pct}%</span>
                <button type="button" onclick="openGoalModal('${g.id}')" aria-label="Edit ${escapeHtml(g.name)}" title="Edit" class="p-1 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer no-print">
                  <span class="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button type="button" onclick="deleteGoal('${g.id}')" aria-label="Delete ${escapeHtml(g.name)}" title="Delete" class="p-1 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer no-print">
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
            <div>
              <div class="flex justify-between text-body-md mb-1.5 tabular-nums">
                <span class="font-semibold text-primary-green dark:text-dark-primary">${formatINR(g.saved)}</span>
                <span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">of ${formatINR(g.target)}</span>
              </div>
              <div class="w-full h-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high overflow-hidden">
                <div class="h-full bg-primary-green rounded-full transition-all duration-300" style="width:${pct}%"></div>
              </div>
            </div>
            <div class="flex justify-end no-print">
              <button type="button" onclick="contributeGoal('${g.id}', 5000)" class="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-primary-green text-primary-green dark:text-dark-primary hover:bg-primary-container/50 font-label text-label-sm cursor-pointer">
                <span class="material-symbols-outlined text-[16px]">add</span><span>Add ₹5,000</span>
              </button>
            </div>
          </article>`;
        })
        .join('') : `<div class="md:col-span-2 fl-card rounded-md p-10 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No savings goals yet. Click <strong>New Goal</strong> to start saving.</div>`}
    </section>
  `;
}

/* ==================== FAMILY MEMBERS ==================== */
function renderMembers() {
  return `
    <div class="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 class="font-headline text-headline-lg">${t('nav_members')}</h1>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Role-based family access across household and business ledgers</p>
      </div>
      <button type="button" onclick="openMemberModal()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer no-print">
        <span class="material-symbols-outlined text-[18px]">person_add</span><span>Add Member</span>
      </button>
    </div>
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
      ${state.members.length ? state.members
        .map(
          (mb) => `<article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div class="flex items-center gap-3">
              ${
                mb.avatar
                  ? `<img src="${mb.avatar}" alt="${escapeHtml(mb.name)}" class="w-12 h-12 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant">`
                  : `<span class="w-12 h-12 rounded-full bg-primary-container text-on-primary-container font-headline text-title-md inline-flex items-center justify-center">${escapeHtml(mb.initials)}</span>`
              }
              <div class="min-w-0 flex-1">
                <h2 class="font-title text-title-md truncate">${escapeHtml(mb.name)}</h2>
                <p class="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">@${escapeHtml(mb.handle)}</p>
              </div>
              <div class="inline-flex items-center gap-0.5 shrink-0 no-print">
                <button type="button" onclick="openMemberModal('${escapeHtml(mb.handle)}')" aria-label="Edit ${escapeHtml(mb.name)}" title="Edit" class="p-1 rounded text-light-on-surface-variant hover:text-primary-green hover:bg-primary-container/50 cursor-pointer">
                  <span class="material-symbols-outlined text-[18px]">edit</span>
                </button>
                <button type="button" onclick="deleteMember('${escapeHtml(mb.handle)}')" aria-label="Delete ${escapeHtml(mb.name)}" title="Delete" class="p-1 rounded text-light-on-surface-variant hover:text-expense-red hover:bg-expense-container/50 cursor-pointer">
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
            <div class="flex flex-col gap-1.5 text-body-md border-t border-light-outline-variant dark:border-dark-outline-variant pt-3">
              <div class="flex justify-between"><span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">Role</span><span class="font-semibold">${escapeHtml(mb.role)}</span></div>
              <div class="flex justify-between"><span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">Ledgers</span><span class="font-semibold text-right">${escapeHtml(mb.ventures)}</span></div>
              <div class="flex justify-between items-center"><span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">Access</span><span class="px-2 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm">${escapeHtml(mb.access)}</span></div>
            </div>
          </article>`
        )
        .join('') : `<div class="sm:col-span-2 lg:col-span-4 fl-card rounded-md p-10 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">No family members added yet.</div>`}
    </section>
  `;
}

/* ==================== SETTINGS ==================== */
function renderSettings() {
  return `
    <div>
      <h1 class="font-headline text-headline-lg">${t('nav_settings')}</h1>
      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Customize language, appearance, and demo ledger data</p>
    </div>

    <section class="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
      <article class="fl-card rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <h2 class="font-title text-title-md">Preferences</h2>
        <div class="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div><p class="font-label text-label-lg">Display Language</p><p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Switch between English &amp; தமிழ்</p></div>
          ${langPill(true)}
        </div>
        <div class="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div><p class="font-label text-label-lg">Theme Appearance</p><p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Current: ${state.darkMode ? 'Dark Mode' : 'Light Mode'}</p></div>
          <button type="button" onclick="toggleDarkMode()" class="px-4 py-2 rounded fl-card hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-sm cursor-pointer">
            Switch to ${state.darkMode ? 'Light' : 'Dark'}
          </button>
        </div>
        <div class="flex items-center justify-between py-2">
          <div><p class="font-label text-label-lg">Currency Format</p><p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Indian Rupee (₹) with lakhs/crores grouping</p></div>
          <span class="font-mono text-mono-md text-primary-green dark:text-dark-primary">INR (₹)</span>
        </div>
      </article>

      <article class="fl-card rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div class="flex flex-col gap-2">
          <h2 class="font-title text-title-md">Data Management</h2>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">All entries you add are saved locally in this browser's storage. Export them to CSV anytime or clear all records to start fresh.</p>
        </div>
        <div class="flex flex-wrap gap-gutter-sm">
          <button type="button" onclick="handleExport()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">download</span><span>Export CSV</span>
          </button>
          <button type="button" onclick="resetDemoData()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded border border-expense-red text-expense-red dark:text-dark-error hover:bg-expense-container/50 font-label text-label-lg cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">delete_sweep</span><span>Clear All Data</span>
          </button>
        </div>
      </article>
    </section>
  `;
}

/* ==================== MODALS ==================== */
function openModal(title, bodyHtml) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.innerHTML = `<div class="animate-modal fl-card rounded-lg w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
    <div class="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
      <h2 class="font-headline text-title-lg">${escapeHtml(title)}</h2>
      <button type="button" onclick="closeModal()" aria-label="Close modal" class="p-1.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>
    <div class="p-gutter-lg">${bodyHtml}</div>
  </div>`;
  root.hidden = false;
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) {
    root.hidden = true;
    root.removeAttribute('role');
    root.removeAttribute('aria-modal');
    root.innerHTML = '';
  }
}

function openTxModal(defaults = {}, editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const src = existing || defaults;
  const biz = src.business || 'home';
  const type = src.type || 'expense';
  const cat = src.category || '';
  const desc = src.description || '';
  const amountVal = existing ? existing.amount : '';
  const dateVal = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const methodVal = existing ? existing.method : 'UPI';

  openModal(
    existing ? `Edit Transaction (${existing.id})` : t('btn_add_tx'),
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitTx(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Type</span>
          <select name="type" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="income" ${type === 'income' ? 'selected' : ''}>Income (+)</option>
            <option value="expense" ${type === 'expense' ? 'selected' : ''}>Expense (-)</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Business</span>
          <select name="business" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="home" ${biz === 'home' ? 'selected' : ''}>Home</option>
            <option value="animals" ${biz === 'animals' ? 'selected' : ''}>Animals</option>
            <option value="agriculture" ${biz === 'agriculture' ? 'selected' : ''}>Agriculture</option>
            <option value="power-loom" ${biz === 'power-loom' ? 'selected' : ''}>Power Loom</option>
          </select>
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" min="0.01" step="0.01" required value="${escapeHtml(amountVal)}" placeholder="2500" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(dateVal)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Category</span>
          <input name="category" type="text" required value="${escapeHtml(cat)}" placeholder="Grocery, Milk Sales, Yarn..." class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="UPI" ${methodVal === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Cash" ${methodVal === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="Bank Transfer" ${methodVal === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
      </div>
      <label class="flex flex-col gap-1">
        <span class="font-label text-label-sm">Description</span>
        <input name="description" type="text" required value="${escapeHtml(desc)}" placeholder="e.g., Morning Milk Sales (40L)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
      </label>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Entry' : 'Save Entry'}</button>
      </div>
    </form>`
  );
}

function openVoiceModal() {
  openModal(
    'Voice Entry (English / தமிழ்)',
    `<div class="flex flex-col items-center gap-gutter-md text-center py-2">
      <button type="button" onclick="startVoiceCapture()" id="mic-btn" class="w-20 h-20 rounded-full bg-primary-container text-primary-green inline-flex items-center justify-center cursor-pointer animate-mic" aria-label="Start listening">
        <span class="material-symbols-outlined text-[36px]">mic</span>
      </button>
      <p id="voice-status" class="font-title text-title-md">Click the mic and speak in English or தமிழ்</p>
      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Example: "Milk sales 3500 rupees" or "Home grocery expense 1200"</p>
    </div>`
  );
}

function startVoiceCapture() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const status = document.getElementById('voice-status');
  if (!SR) {
    if (status) status.textContent = 'Browser speech API unavailable — please use Add Transaction instead.';
    return;
  }
  const rec = new SR();
  rec.lang = state.lang === 'ta' ? 'ta-IN' : 'en-IN';
  if (status) status.textContent = 'Listening...';
  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    const amtMatch = text.match(/(\d[\d,]*)/);
    const amount = amtMatch ? Number(amtMatch[1].replace(/,/g, '')) : 1000;
    const lower = text.toLowerCase();
    const business = lower.includes('milk') || lower.includes('cow') || lower.includes('goat') ? 'animals'
      : lower.includes('loom') || lower.includes('yarn') || lower.includes('cloth') ? 'power-loom'
      : lower.includes('paddy') || lower.includes('crop') || lower.includes('farm') ? 'agriculture' : 'home';
    const type = lower.includes('sale') || lower.includes('income') || lower.includes('rent') || lower.includes('salary') ? 'income' : 'expense';
    closeModal();
    openTxModal({ business, type, category: type === 'income' ? 'Sales' : 'General', description: text });
    const amtInput = document.querySelector('#modal-root input[name="amount"]');
    if (amtInput) amtInput.value = amount;
  };
  rec.onerror = () => {
    if (status) status.textContent = 'Could not hear audio — please try again.';
  };
  rec.start();
}

function applyVoicePhrase(business, type, category, amount, description) {
  closeModal();
  openTxModal({ business, type, category, description });
  const amtInput = document.querySelector('#modal-root input[name="amount"]');
  if (amtInput) amtInput.value = amount;
}

function openAnimalModal(editId = null) {
  const existing = editId ? state.animals.find((x) => x.id === editId) : null;
  openModal(
    existing ? `Edit Animal (${existing.group})` : t('btn_add_animal'),
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitAnimal(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Batch / Group Name</span><input name="group" required value="${escapeHtml(existing ? existing.group : '')}" placeholder="e.g. Cows Batch A" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Type</span><select name="type" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="Cow" ${existing && existing.type === 'Cow' ? 'selected' : ''}>Cow</option><option value="Goat" ${existing && existing.type === 'Goat' ? 'selected' : ''}>Goat</option></select></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Quantity</span><input name="qty" type="number" min="1" required value="${escapeHtml(existing ? existing.qty : '')}" placeholder="e.g. 2" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Daily Milk (L)</span><input name="dailyMilk" type="number" min="0" required value="${escapeHtml(existing ? existing.dailyMilk : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Sales Qty (L)</span><input name="salesQty" type="number" min="0" required value="${escapeHtml(existing ? existing.salesQty : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Price / L (₹)</span><input name="price" type="number" min="0" required value="${escapeHtml(existing ? existing.pricePerLitre : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Animal' : 'Save Animal'}</button>
      </div>
    </form>`
  );
}

function openCropModal(editId = null) {
  const existing = editId ? state.crops.find((x) => x.id === editId) : null;
  const landBase = existing ? String(existing.land || '').replace(/\s*\([^)]*\)\s*$/, '').trim() : '';
  openModal(
    existing ? `Edit Crop (${existing.name})` : t('btn_add_crop'),
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitCrop(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Crop Name</span><input name="name" required value="${escapeHtml(existing ? existing.name : '')}" placeholder="e.g. Paddy" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Season</span><select name="season" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="Samba" ${existing && existing.season === 'Samba' ? 'selected' : ''}>Samba</option><option value="Kuruvai" ${existing && existing.season === 'Kuruvai' ? 'selected' : ''}>Kuruvai</option><option value="Annual" ${existing && existing.season === 'Annual' ? 'selected' : ''}>Annual</option></select></label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Land Plot</span><input name="land" required value="${escapeHtml(landBase)}" placeholder="Plot name" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Acres</span><input name="acres" type="number" step="0.5" min="0.5" required value="${escapeHtml(existing ? existing.acres : '')}" placeholder="e.g. 2.0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Production (Tons)</span><input name="production" type="number" step="0.1" min="0" required value="${escapeHtml(existing ? existing.production : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Est. Profit (₹)</span><input name="profit" type="number" min="0" required value="${escapeHtml(existing ? existing.profit : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Status</span><select name="status" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="Growing" ${!existing || existing.status === 'Growing' ? 'selected' : ''}>Growing</option><option value="Harvested" ${existing && existing.status === 'Harvested' ? 'selected' : ''}>Harvested</option></select></label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Crop' : 'Save Crop'}</button>
      </div>
    </form>`
  );
}

function openLoomModal(editId = null) {
  const existing = editId ? state.loomOrders.find((x) => x.id === editId) : null;
  openModal(
    existing ? `Edit Order (${existing.id})` : 'Add Customer Order',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitLoomOrder(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Customer Name</span><input name="customer" required value="${escapeHtml(existing ? existing.customer : '')}" placeholder="Enter customer name" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Cloth (m)</span><input name="meters" type="number" min="1" required value="${escapeHtml(existing ? existing.meters : '')}" placeholder="e.g. 500" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Amount (₹)</span><input name="amount" type="number" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Status</span><select name="status" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="Pending" ${!existing || existing.status === 'Pending' ? 'selected' : ''}>Pending</option><option value="Paid" ${existing && existing.status === 'Paid' ? 'selected' : ''}>Paid</option></select></label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Order' : 'Save Order'}</button>
      </div>
    </form>`
  );
}

function openGoalModal(editId = null) {
  const existing = editId ? state.savingsGoals.find((x) => x.id === editId) : null;
  openModal(
    existing ? `Edit Goal (${existing.name})` : 'New Savings Goal',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitGoal(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Goal Name</span><input name="name" required value="${escapeHtml(existing ? existing.name : '')}" placeholder="Enter goal name" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Target (₹)</span><input name="target" type="number" min="100" required value="${escapeHtml(existing ? existing.target : '')}" placeholder="e.g. 50000" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Saved (₹)</span><input name="saved" type="number" min="0" required value="${escapeHtml(existing ? existing.saved : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Target Date</span><input name="due" type="month" required value="${escapeHtml(existing ? existing.due : '')}" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Goal' : 'Create Goal'}</button>
      </div>
    </form>`
  );
}

function openMemberModal(editHandle = null) {
  const existing = editHandle ? state.members.find((x) => x.handle === editHandle) : null;
  openModal(
    existing ? `Edit Member (${existing.name})` : 'Add Family Member',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitMember(event)">
      <input type="hidden" name="editHandle" value="${escapeHtml(existing ? existing.handle : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Full Name</span><input name="name" required value="${escapeHtml(existing ? existing.name : '')}" placeholder="Enter full name" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Username / Handle</span><input name="handle" required value="${escapeHtml(existing ? existing.handle : '')}" placeholder="e.g. member1" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Role</span><select name="role" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="Family Member" ${!existing || existing.role === 'Family Member' ? 'selected' : ''}>Family Member</option><option value="Admin" ${existing && existing.role === 'Admin' ? 'selected' : ''}>Admin</option><option value="Viewer" ${existing && existing.role === 'Viewer' ? 'selected' : ''}>Viewer</option></select></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Access</span><select name="access" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="Editor" ${!existing || existing.access === 'Editor' ? 'selected' : ''}>Editor</option><option value="Full Access" ${existing && existing.access === 'Full Access' ? 'selected' : ''}>Full Access</option><option value="Viewer" ${existing && existing.access === 'Viewer' ? 'selected' : ''}>Viewer</option></select></label>
      </div>
      <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Ledgers</span><input name="ventures" required value="${escapeHtml(existing ? existing.ventures : '')}" placeholder="e.g. Home, Animals, Agriculture, Power Loom" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Member' : 'Add Member'}</button>
      </div>
    </form>`
  );
}

function openPendingPaymentModal(editId = null) {
  const existing = editId ? state.pendingPayments.find((x) => x.id === editId) : null;
  openModal(
    existing ? `Edit Pending Payment (${existing.party})` : 'Add Pending Payment',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitPendingPayment(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Party Name</span><input name="party" required value="${escapeHtml(existing ? existing.party : '')}" placeholder="Customer or supplier" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Business</span><select name="business" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="home" ${existing && existing.business === 'home' ? 'selected' : ''}>Home</option><option value="animals" ${existing && existing.business === 'animals' ? 'selected' : ''}>Animals</option><option value="agriculture" ${existing && existing.business === 'agriculture' ? 'selected' : ''}>Agriculture</option><option value="power-loom" ${existing && existing.business === 'power-loom' ? 'selected' : ''}>Power Loom</option></select></label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Type</span><select name="type" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="receivable" ${!existing || existing.type === 'receivable' ? 'selected' : ''}>Receivable</option><option value="payable" ${existing && existing.type === 'payable' ? 'selected' : ''}>Payable</option></select></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Amount (₹)</span><input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="0" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums"></label>
        <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Status</span><select name="paid" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"><option value="false" ${!existing || !existing.paid ? 'selected' : ''}>Due</option><option value="true" ${existing && existing.paid ? 'selected' : ''}>Settled</option></select></label>
      </div>
      <label class="flex flex-col gap-1"><span class="font-label text-label-sm">Note</span><input name="note" required value="${escapeHtml(existing ? existing.note : '')}" placeholder="e.g. Due 30 Dec" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md"></label>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Payment' : 'Save Payment'}</button>
      </div>
    </form>`
  );
}

function submitPendingPayment(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const payload = {
    party: String(fd.get('party')).trim(),
    business: String(fd.get('business')),
    type: String(fd.get('type')),
    amount: Math.max(1, Number(fd.get('amount'))),
    paid: String(fd.get('paid')) === 'true',
    note: String(fd.get('note')).trim(),
  };
  if (editId) {
    const existing = state.pendingPayments.find((x) => x.id === editId);
    if (existing) Object.assign(existing, payload);
    showToast(`Updated ${payload.party}`);
  } else {
    state.pendingPayments.unshift({ id: nextId(state.pendingPayments, 'PAY-'), ...payload });
    showToast(`Added ${payload.party}`);
  }
  saveState(state);
  closeModal();
  render();
}

function submitMember(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editHandle = String(fd.get('editHandle') || '').trim();
  const name = String(fd.get('name')).trim();
  const handle = String(fd.get('handle')).trim().toLowerCase().replace(/\s+/g, '.');
  if (state.members.some((m) => m.handle === handle && m.handle !== editHandle)) {
    showToast('Member handle already exists', 'error');
    return;
  }
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'FM';
  if (editHandle) {
    const existing = state.members.find((m) => m.handle === editHandle);
    if (existing) {
      existing.name = name;
      existing.handle = handle;
      existing.role = String(fd.get('role'));
      existing.access = String(fd.get('access'));
      existing.ventures = String(fd.get('ventures')).trim();
      existing.initials = initials;
    }
    showToast(`Updated ${name}`);
  } else {
    state.members.push({
      name,
      handle,
      role: String(fd.get('role')),
      access: String(fd.get('access')),
      ventures: String(fd.get('ventures')).trim(),
      initials,
      avatar: '',
    });
    showToast(`Added ${name}`);
  }
  saveState(state);
  closeModal();
  render();
}

function handleForgotPassword() {
  const email = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
  const errEl = document.getElementById('login-error');
  if (!/^[^\s@]+@gmail\.com$/i.test(email)) {
    if (errEl) {
      errEl.textContent = state.lang === 'ta'
        ? 'முதலில் சரியான Gmail ID ஐ உள்ளிடவும் (name@gmail.com).'
        : 'Enter your Gmail ID first (e.g. name@gmail.com) to reset password.';
      errEl.hidden = false;
    }
    return;
  }
  if (errEl) errEl.hidden = true;
  showToast(`Password reset instructions prepared for ${email}`);
}

/* ==================== ACTION HANDLERS ==================== */
function enterDemo(route) {
  state.loggedIn = true;
  saveState(state);
  navigate(route || 'dashboard');
}

function nameFromEmail(email) {
  const local = (email || '').split('@')[0] || 'Family Admin';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function handleLogin(e) {
  e.preventDefault();
  const email = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
  const errEl = document.getElementById('login-error');
  if (!/^[^\s@]+@gmail\.com$/i.test(email)) {
    if (errEl) {
      errEl.textContent = state.lang === 'ta'
        ? 'சரியான Gmail ID ஐ உள்ளிடவும் (எ.கா. name@gmail.com).'
        : 'Please enter a valid Gmail ID (ending with @gmail.com).';
      errEl.hidden = false;
    }
    return;
  }
  if (errEl) errEl.hidden = true;
  state.user.email = email;
  state.user.username = email;
  state.user.name = nameFromEmail(email);
  state.loggedIn = true;
  saveState(state);
  showToast(`Welcome, ${state.user.name}`);
  navigate('dashboard');
}

function openGoogleSignInModal() {
  openModal(
    t('login_google'),
    `<form class="flex flex-col gap-gutter-md" onsubmit="handleGoogleSignIn(event)">
      <div class="p-3 rounded-md bg-info-container text-on-info-container text-body-md">
        Enter your Google account Gmail ID to sign in locally. For live Google OAuth 2.0 verification in production, configure a Google Cloud OAuth Client ID.
      </div>
      <label class="flex flex-col gap-1">
        <span class="font-label text-label-sm">${t('login_email')}</span>
        <input id="google-email" type="email" required value="${escapeHtml(state.user.email || '')}" placeholder="yourname@gmail.com" autocomplete="email" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2.5 px-3 text-body-md focus:border-primary-green focus:ring-1 focus:ring-primary-green focus:outline-none">
      </label>
      <p id="google-error" hidden class="text-body-md text-expense-red font-semibold"></p>
      <div class="flex justify-end gap-2 pt-1">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="inline-flex items-center gap-2 px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">
          <span>Continue</span>
        </button>
      </div>
    </form>`
  );
}

function handleGoogleSignIn(e) {
  e.preventDefault();
  const email = (document.getElementById('google-email')?.value || '').trim().toLowerCase();
  const errEl = document.getElementById('google-error');
  if (!/^[^\s@]+@gmail\.com$/i.test(email)) {
    if (errEl) {
      errEl.textContent = 'Please enter a valid @gmail.com address.';
      errEl.hidden = false;
    }
    return;
  }
  state.user.email = email;
  state.user.username = email;
  state.user.name = nameFromEmail(email);
  state.loggedIn = true;
  saveState(state);
  closeModal();
  showToast(`Signed in as ${email}`);
  navigate('dashboard');
}

function togglePasswordVisibility() {
  const inp = document.getElementById('login-password');
  const ico = document.getElementById('eye-icon');
  if (!inp || !ico) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  ico.textContent = inp.type === 'password' ? 'visibility' : 'visibility_off';
}

function toggleMobileDrawer() {
  mobileDrawerOpen = !mobileDrawerOpen;
  render();
}

function toggleNotif() {
  notifOpen = !notifOpen;
  render();
}

function markAllNotifsRead() {
  state.notifications.forEach((n) => (n.read = true));
  notifOpen = false;
  saveState(state);
  render();
}

function openNotif(id, route) {
  const n = state.notifications.find((x) => x.id === id);
  if (n) n.read = true;
  notifOpen = false;
  saveState(state);
  navigate(route);
}

function handleGlobalSearch(val) {
  searchQuery = val;
  renderMainOnly();
}

function handleExport() {
  exportTransactionsCSV(state.transactions);
  showToast('CSV report downloaded');
}

function submitTx(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const amount = Math.max(0.01, Number(fd.get('amount')));
  const date = String(fd.get('date'));
  const business = String(fd.get('business'));
  const category = String(fd.get('category')).trim();
  const description = String(fd.get('description')).trim();
  const method = String(fd.get('method'));
  const type = String(fd.get('type'));
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      existing.date = date;
      existing.displayDate = formatShortDate(date);
      existing.business = business;
      existing.category = category;
      existing.description = description;
      existing.method = method;
      existing.type = type;
      existing.amount = amount;
      showToast(`Updated ${existing.id} (${formatINR(amount)})`);
    }
  } else {
    const tx = {
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business,
      category,
      description,
      method,
      type,
      amount,
      isUserAdded: true,
    };
    state.transactions.unshift(tx);
    showToast(`Saved ${tx.type === 'income' ? '+' : '-'}${formatINR(tx.amount)} (${businessLabel(tx.business)})`);
  }
  saveState(state);
  closeModal();
  render();
}

function editTransaction(id) {
  const tx = state.transactions.find((x) => x.id === id);
  if (!tx) return;
  if (tx.business === 'animals') {
    if (tx.type === 'income' && (tx.animal || tx.category === 'Milk' || tx.category === 'Sale')) {
      return openAnimalIncomeModal(tx.id);
    }
    if (tx.type === 'expense' && (tx.animal || tx.category === 'Food' || tx.category === 'Medical' || tx.category === 'Purchase')) {
      return openAnimalExpenseModal(tx.id);
    }
  } else if (tx.business === 'agriculture') {
    if (tx.type === 'income' && (tx.cropName || tx.quantity != null)) {
      return openAgriIncomeModal(tx.id);
    }
    if (tx.type === 'expense' && (tx.quantity != null || tx.unitPrice != null)) {
      return openAgriExpenseModal(tx.id);
    }
  } else if (tx.business === 'power-loom') {
    if (tx.isSalary || tx.category === 'Salary') {
      return openLoomSalaryModal(tx.id);
    }
    if (tx.type === 'income' && !tx.isOrderSettlement && (tx.loomNo || tx.quantity != null)) {
      return openLoomIncomeModal(tx.id);
    }
    if (tx.type === 'expense' && (tx.quantity != null || tx.unitPrice != null)) {
      return openLoomExpenseModal(tx.id);
    }
  }
  return openTxModal({}, tx.id);
}

function deleteTransaction(id) {
  const tx = state.transactions.find((x) => x.id === id);
  if (!tx || !confirm(`Delete transaction ${id}?`)) return;
  state.transactions = state.transactions.filter((x) => x.id !== id);
  if (tx.business === 'power-loom' && tx.type === 'income' && tx.quantity) {
    const last = state.monthlySeries[state.monthlySeries.length - 1];
    if (last) last.loomMeters = Math.max(0, Number(last.loomMeters || 0) - Number(tx.quantity || 0));
  }
  saveState(state);
  showToast(`Deleted ${id}`);
  render();
}

function deletePendingPayment(id) {
  const p = state.pendingPayments.find((x) => x.id === id);
  if (!p || !confirm(`Delete pending payment for ${p.party}?`)) return;
  state.pendingPayments = state.pendingPayments.filter((x) => x.id !== id);
  saveState(state);
  showToast(`Deleted ${p.party}`);
  render();
}

function deleteAnimal(id) {
  const a = state.animals.find((x) => x.id === id);
  if (!a || !confirm(`Delete animal record "${a.group}"?`)) return;
  state.animals = state.animals.filter((x) => x.id !== id);
  saveState(state);
  showToast(`Deleted ${a.group}`);
  render();
}

function deleteCrop(id) {
  const c = state.crops.find((x) => x.id === id);
  if (!c || !confirm(`Delete crop record "${c.name}"?`)) return;
  state.crops = state.crops.filter((x) => x.id !== id);
  saveState(state);
  showToast(`Deleted ${c.name}`);
  render();
}

function deleteLoomOrder(id) {
  const o = state.loomOrders.find((x) => x.id === id);
  if (!o || !confirm(`Delete order ${o.id} (${o.customer})?`)) return;
  state.loomOrders = state.loomOrders.filter((x) => x.id !== id);
  const last = state.monthlySeries[state.monthlySeries.length - 1];
  if (last) last.loomMeters = Math.max(0, Number(last.loomMeters || 0) - Number(o.meters || 0));
  saveState(state);
  showToast(`Deleted ${o.id}`);
  render();
}

function deleteGoal(id) {
  const g = state.savingsGoals.find((x) => x.id === id);
  if (!g || !confirm(`Delete savings goal "${g.name}"?`)) return;
  state.savingsGoals = state.savingsGoals.filter((x) => x.id !== id);
  saveState(state);
  showToast(`Deleted ${g.name}`);
  render();
}

function deleteMember(handle) {
  const mb = state.members.find((x) => x.handle === handle);
  if (!mb || !confirm(`Remove family member "${mb.name}"?`)) return;
  state.members = state.members.filter((x) => x.handle !== handle);
  saveState(state);
  showToast(`Removed ${mb.name}`);
  render();
}

function settlePayment(id) {
  const p = state.pendingPayments.find((x) => x.id === id);
  if (!p || p.paid) return;
  p.paid = true;
  const today = new Date().toISOString().slice(0, 10);
  state.transactions.unshift({
    id: nextTxId(),
    date: today,
    displayDate: formatShortDate(today),
    business: p.business,
    category: p.type === 'receivable' ? 'Settlement Received' : 'Bill Payment',
    description: `Settled: ${p.party}`,
    method: 'Bank Transfer',
    type: p.type === 'receivable' ? 'income' : 'expense',
    amount: p.amount,
    isUserAdded: true,
  });
  saveState(state);
  showToast(`Marked ${p.party} as settled`);
  render();
}

/* ==================== SPECIALIZED MODULE MODALS ==================== */
function nextId(list, prefix, start = 1) {
  const maxNum = list.reduce((mx, item) => {
    const m = String(item.id || '').match(/(\d+)$/);
    return m ? Math.max(mx, Number(m[1])) : mx;
  }, start - 1);
  return prefix + (maxNum + 1);
}

function nextTxId() {
  return nextId(state.transactions, 'TXN-', 1001);
}

function autoCalcAmount(formEl, qtyField = 'quantity') {
  if (!formEl) return;
  const q = parseFloat(formEl.querySelector(`[name="${qtyField}"]`)?.value);
  const p = parseFloat(formEl.querySelector('[name="unitPrice"]')?.value);
  const amtEl = formEl.querySelector('[name="amount"]');
  if (amtEl && !Number.isNaN(q) && !Number.isNaN(p) && q > 0 && p > 0) {
    amtEl.value = Math.round(q * p * 100) / 100;
  }
}

function animalOptionsHtml(selected = '') {
  const base = ['Cow', 'Goat'];
  const custom = state.animals.map((a) => a.group).filter(Boolean);
  const list = selected ? [...base, ...custom, selected] : [...base, ...custom];
  const unique = [...new Set(list)];
  return unique.map((v) => `<option value="${escapeHtml(v)}" ${v === selected ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');
}

function openAnimalIncomeModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const cat = existing ? existing.category : 'Milk';
  const method = existing ? existing.method : 'Cash';
  openModal(
    existing ? `Animals — Edit Income (${existing.id})` : 'Animals — Add Income',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitAnimalIncome(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Select Animal</span>
          <select name="animal" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            ${animalOptionsHtml(existing ? existing.animal : '')}
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Category</span>
          <select name="category" id="animal-inc-cat" onchange="toggleAnimalIncomeFields()" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Milk" ${cat === 'Milk' ? 'selected' : ''}>Milk</option>
            <option value="Sale" ${cat === 'Sale' ? 'selected' : ''}>Sale</option>
          </select>
        </label>
      </div>
      <div id="animal-milk-row" ${cat !== 'Milk' ? 'hidden' : ''} class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Litres (L)</span>
          <input name="litres" type="number" step="0.1" min="0.1" value="${escapeHtml(existing && existing.litres != null ? existing.litres : '')}" placeholder="e.g. 20" oninput="autoCalcAmount(this.form,'litres')" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Price / Litre (₹)</span>
          <input name="unitPrice" type="number" step="0.1" min="0" value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Optional" oninput="autoCalcAmount(this.form,'litres')" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Enter amount" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Notes (Optional)</span>
          <input name="notes" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Optional note" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Income' : 'Save Income'}</button>
      </div>
    </form>`
  );
}

function toggleAnimalIncomeFields() {
  const cat = document.getElementById('animal-inc-cat')?.value;
  const row = document.getElementById('animal-milk-row');
  if (row) row.hidden = cat !== 'Milk';
}

function submitAnimalIncome(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const animal = String(fd.get('animal'));
  const category = String(fd.get('category'));
  const litres = category === 'Milk' && fd.get('litres') ? Number(fd.get('litres')) : null;
  const unitPrice = category === 'Milk' && fd.get('unitPrice') ? Number(fd.get('unitPrice')) : null;
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  const notes = String(fd.get('notes') || '').trim();
  const desc = notes || (category === 'Milk' ? `${animal} Milk${litres ? ` (${litres} L)` : ''}` : `${animal} Sale`);
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        animal,
        category,
        litres,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: desc,
      });
    }
    showToast(`Updated ${animal} ${category}: +${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'animals',
      type: 'income',
      animal,
      category,
      litres,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: desc,
      isUserAdded: true,
    });
    showToast(`Saved ${animal} ${category}: +${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function openAnimalExpenseModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const cat = existing ? existing.category : 'Food';
  const method = existing ? existing.method : 'Cash';
  const selAnimal = existing ? existing.animal : 'All Animals';
  openModal(
    existing ? `Animals — Edit Expense (${existing.id})` : 'Animals — Add Expense',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitAnimalExpense(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Select Animal</span>
          <select name="animal" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="All Animals" ${selAnimal === 'All Animals' ? 'selected' : ''}>All Animals</option>
            ${animalOptionsHtml(selAnimal === 'All Animals' ? '' : selAnimal)}
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Category</span>
          <select name="category" id="animal-exp-cat" onchange="toggleAnimalExpenseFields()" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Food" ${cat === 'Food' ? 'selected' : ''}>Food</option>
            <option value="Medical" ${cat === 'Medical' ? 'selected' : ''}>Medical</option>
            <option value="Purchase" ${cat === 'Purchase' ? 'selected' : ''}>Purchase</option>
          </select>
        </label>
      </div>
      <div id="animal-food-qty-row" ${cat !== 'Food' ? 'hidden' : ''} class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Quantity (Food)</span>
          <input name="quantity" type="number" step="0.1" min="0.1" value="${escapeHtml(existing && existing.quantity != null ? existing.quantity : '')}" placeholder="e.g. 50 (kg/bags)" oninput="autoCalcAmount(this.form,'quantity')" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Unit Price (₹)</span>
          <input name="unitPrice" type="number" step="0.1" min="0" value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Optional" oninput="autoCalcAmount(this.form,'quantity')" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Enter amount" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Notes (Optional)</span>
          <input name="notes" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Optional note" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">${existing ? 'Update Expense' : 'Save Expense'}</button>
      </div>
    </form>`
  );
}

function toggleAnimalExpenseFields() {
  const cat = document.getElementById('animal-exp-cat')?.value;
  const row = document.getElementById('animal-food-qty-row');
  if (row) row.hidden = cat !== 'Food';
}

function submitAnimalExpense(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const animal = String(fd.get('animal'));
  const category = String(fd.get('category'));
  const quantity = category === 'Food' && fd.get('quantity') ? Number(fd.get('quantity')) : null;
  const unitPrice = category === 'Food' && fd.get('unitPrice') ? Number(fd.get('unitPrice')) : null;
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  const notes = String(fd.get('notes') || '').trim();
  const desc = notes || `${animal} ${category}${quantity ? ` (Qty: ${quantity})` : ''}`;
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        animal,
        category,
        quantity,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: desc,
      });
    }
    showToast(`Updated ${animal} ${category}: -${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'animals',
      type: 'expense',
      animal,
      category,
      quantity,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: desc,
      isUserAdded: true,
    });
    showToast(`Saved ${animal} ${category}: -${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function openAgriIncomeModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const method = existing ? existing.method : 'Cash';
  const cropList = [...new Set(state.crops.map((c) => c.name))];
  openModal(
    existing ? `Agriculture — Edit Income (${existing.id})` : 'Agriculture — Add Income',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitAgriIncome(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Crop Name</span>
          <input name="cropName" list="agri-crop-list" required value="${escapeHtml(existing ? (existing.cropName || '') : '')}" placeholder="e.g. Paddy, Sugarcane" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
          <datalist id="agri-crop-list">${cropList.map((n) => `<option value="${escapeHtml(n)}">`).join('')}</datalist>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Quantity</span>
          <input name="quantity" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.quantity != null ? existing.quantity : '')}" placeholder="Qty" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Price (₹)</span>
          <input name="unitPrice" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Price" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Auto" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Notes (Optional)</span>
          <input name="notes" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Optional note" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Income' : 'Save Income'}</button>
      </div>
    </form>`
  );
}

function submitAgriIncome(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const cropName = String(fd.get('cropName')).trim();
  const quantity = Number(fd.get('quantity'));
  const unitPrice = Number(fd.get('unitPrice'));
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  const notes = String(fd.get('notes') || '').trim();
  const desc = notes || `${cropName} (Qty: ${quantity} × ₹${unitPrice})`;
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        cropName,
        quantity,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: desc,
      });
    }
    showToast(`Updated ${cropName} income: +${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'agriculture',
      type: 'income',
      cropName,
      category: 'Crop Sale',
      quantity,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: desc,
      isUserAdded: true,
    });
    showToast(`Saved ${cropName} income: +${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function openAgriExpenseModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const method = existing ? existing.method : 'Cash';
  openModal(
    existing ? `Agriculture — Edit Expense (${existing.id})` : 'Agriculture — Add Expense',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitAgriExpense(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Type of Expense</span>
          <input name="category" list="agri-exp-list" required value="${escapeHtml(existing ? existing.category : '')}" placeholder="Seeds, Fertilizer, Labour..." class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
          <datalist id="agri-exp-list">
            <option value="Seeds"><option value="Fertilizer"><option value="Labour"><option value="Pesticide"><option value="Tractor / Ploughing"><option value="Irrigation"><option value="Other">
          </datalist>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Quantity</span>
          <input name="quantity" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.quantity != null ? existing.quantity : '')}" placeholder="Qty" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Price (₹)</span>
          <input name="unitPrice" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Price" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Auto" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Notes (Optional)</span>
          <input name="notes" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Optional note" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">${existing ? 'Update Expense' : 'Save Expense'}</button>
      </div>
    </form>`
  );
}

function submitAgriExpense(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const category = String(fd.get('category')).trim();
  const quantity = Number(fd.get('quantity'));
  const unitPrice = Number(fd.get('unitPrice'));
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  const notes = String(fd.get('notes') || '').trim();
  const desc = notes || `${category} (Qty: ${quantity} × ₹${unitPrice})`;
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        category,
        quantity,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: desc,
      });
    }
    showToast(`Updated ${category} expense: -${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'agriculture',
      type: 'expense',
      category,
      quantity,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: desc,
      isUserAdded: true,
    });
    showToast(`Saved ${category} expense: -${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function openLoomIncomeModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const method = existing ? existing.method : 'Bank Transfer';
  openModal(
    existing ? `Power Loom — Edit Income (${existing.id})` : 'Power Loom — Add Income',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitLoomIncome(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Loom No.</span>
          <input name="loomNo" required value="${escapeHtml(existing ? (existing.loomNo || '') : '')}" placeholder="e.g. Loom 1" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Quantity</span>
          <input name="quantity" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.quantity != null ? existing.quantity : '')}" placeholder="Qty" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Price (₹)</span>
          <input name="unitPrice" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Price" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Auto" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Notes (Optional)</span>
          <input name="notes" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Optional note" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-dark-green cursor-pointer">${existing ? 'Update Income' : 'Save Income'}</button>
      </div>
    </form>`
  );
}

function submitLoomIncome(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const loomNo = String(fd.get('loomNo')).trim();
  const quantity = Number(fd.get('quantity'));
  const unitPrice = Number(fd.get('unitPrice'));
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  const notes = String(fd.get('notes') || '').trim();
  const desc = notes || `${loomNo} Cloth (Qty: ${quantity} × ₹${unitPrice})`;
  const last = state.monthlySeries[state.monthlySeries.length - 1];
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      const oldQty = Number(existing.quantity || 0);
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        loomNo,
        quantity,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: desc,
      });
      if (last) last.loomMeters = Math.max(0, Number(last.loomMeters || 0) - oldQty + quantity);
    }
    showToast(`Updated ${loomNo} income: +${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'power-loom',
      type: 'income',
      loomNo,
      category: 'Cloth Income',
      quantity,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: desc,
      isUserAdded: true,
    });
    if (last) last.loomMeters = Number(last.loomMeters || 0) + quantity;
    showToast(`Saved ${loomNo} income: +${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function openLoomExpenseModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const method = existing ? existing.method : 'Cash';
  openModal(
    existing ? `Power Loom — Edit Expense (${existing.id})` : 'Power Loom — Add Expense',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitLoomExpense(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Type of Expense</span>
          <input name="category" list="loom-exp-list" required value="${escapeHtml(existing ? existing.category : '')}" placeholder="Yarn, Electricity, Maint..." class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
          <datalist id="loom-exp-list">
            <option value="Yarn"><option value="Electricity"><option value="Machine Maintenance"><option value="Repair"><option value="Transport"><option value="Other">
          </datalist>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Quantity</span>
          <input name="quantity" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.quantity != null ? existing.quantity : '')}" placeholder="Qty" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Price (₹)</span>
          <input name="unitPrice" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Price" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Auto" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Notes (Optional)</span>
          <input name="notes" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Optional note" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-expense-red text-white font-label text-label-lg hover:opacity-90 cursor-pointer">${existing ? 'Update Expense' : 'Save Expense'}</button>
      </div>
    </form>`
  );
}

function submitLoomExpense(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const category = String(fd.get('category')).trim();
  const quantity = Number(fd.get('quantity'));
  const unitPrice = Number(fd.get('unitPrice'));
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  const notes = String(fd.get('notes') || '').trim();
  const desc = notes || `${category} (Qty: ${quantity} × ₹${unitPrice})`;
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        category,
        quantity,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: desc,
      });
    }
    showToast(`Updated ${category} expense: -${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'power-loom',
      type: 'expense',
      category,
      quantity,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: desc,
      isUserAdded: true,
    });
    showToast(`Saved ${category} expense: -${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function openLoomSalaryModal(editId = null) {
  const existing = editId ? state.transactions.find((x) => x.id === editId) : null;
  const today = existing ? existing.date : new Date().toISOString().slice(0, 10);
  const method = existing ? existing.method : 'Cash';
  openModal(
    existing ? `Power Loom — Edit Salary (${existing.id})` : 'Power Loom — Add Salary',
    `<form class="flex flex-col gap-gutter-md" onsubmit="submitLoomSalary(event)">
      <input type="hidden" name="editId" value="${escapeHtml(existing ? existing.id : '')}">
      <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant bg-warning-container/60 text-on-warning-container px-3 py-2 rounded">
        Salary entries are automatically deducted from Power Loom Net Profit and Family Balance.
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Worker Name</span>
          <input name="workerName" required value="${escapeHtml(existing ? (existing.workerName || '') : '')}" placeholder="Enter name" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Loom No.</span>
          <input name="loomNo" required value="${escapeHtml(existing ? (existing.loomNo || '') : '')}" placeholder="e.g. Loom 1" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Date</span>
          <input name="date" type="date" value="${escapeHtml(today)}" required class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Payment Method</span>
          <select name="method" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md">
            <option value="Cash" ${method === 'Cash' ? 'selected' : ''}>Cash</option>
            <option value="UPI" ${method === 'UPI' ? 'selected' : ''}>UPI</option>
            <option value="Bank Transfer" ${method === 'Bank Transfer' ? 'selected' : ''}>Bank Transfer</option>
          </select>
        </label>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Quantity</span>
          <input name="quantity" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.quantity != null ? existing.quantity : '')}" placeholder="Qty" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Price (₹)</span>
          <input name="unitPrice" type="number" step="0.01" min="0.01" required value="${escapeHtml(existing && existing.unitPrice != null ? existing.unitPrice : '')}" placeholder="Rate" oninput="autoCalcAmount(this.form)" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm">Amount (₹)</span>
          <input name="amount" type="number" step="0.01" min="1" required value="${escapeHtml(existing ? existing.amount : '')}" placeholder="Auto" class="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface py-2 px-3 text-body-md tabular-nums">
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded fl-card font-label text-label-lg cursor-pointer">Cancel</button>
        <button type="submit" class="px-5 py-2 rounded bg-warning text-white font-label text-label-lg hover:opacity-90 cursor-pointer">${existing ? 'Update Salary' : 'Save Salary'}</button>
      </div>
    </form>`
  );
}

function submitLoomSalary(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const workerName = String(fd.get('workerName')).trim();
  const loomNo = String(fd.get('loomNo')).trim();
  const quantity = Number(fd.get('quantity'));
  const unitPrice = Number(fd.get('unitPrice'));
  const amount = Number(fd.get('amount'));
  const date = String(fd.get('date'));
  if (editId) {
    const existing = state.transactions.find((x) => x.id === editId);
    if (existing) {
      Object.assign(existing, {
        date,
        displayDate: formatShortDate(date),
        isSalary: true,
        workerName,
        loomNo,
        category: 'Salary',
        quantity,
        unitPrice,
        amount,
        method: String(fd.get('method')),
        description: `Salary: ${workerName} (${loomNo}, Qty: ${quantity} × ₹${unitPrice})`,
      });
    }
    showToast(`Updated salary (${workerName}): -${formatINR(amount)}`);
  } else {
    state.transactions.unshift({
      id: nextTxId(),
      date,
      displayDate: formatShortDate(date),
      business: 'power-loom',
      type: 'expense',
      isSalary: true,
      workerName,
      loomNo,
      category: 'Salary',
      quantity,
      unitPrice,
      amount,
      method: String(fd.get('method')),
      description: `Salary: ${workerName} (${loomNo}, Qty: ${quantity} × ₹${unitPrice})`,
      isUserAdded: true,
    });
    showToast(`Salary saved (${workerName}): -${formatINR(amount)}`);
  }
  saveState(state);
  closeModal();
  render();
}

function submitAnimal(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const payload = {
    group: String(fd.get('group')).trim(),
    type: String(fd.get('type')),
    qty: Number(fd.get('qty')),
    dailyMilk: Number(fd.get('dailyMilk')),
    salesQty: Number(fd.get('salesQty')),
    pricePerLitre: Number(fd.get('price')),
  };
  if (editId) {
    const existing = state.animals.find((x) => x.id === editId);
    if (existing) Object.assign(existing, payload);
    showToast(`Updated ${payload.group}`);
  } else {
    state.animals.push({ id: nextId(state.animals, 'ANM-'), ...payload });
    showToast('Animal batch added');
  }
  saveState(state);
  closeModal();
  render();
}

function submitCrop(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const acres = Number(fd.get('acres'));
  const payload = {
    name: String(fd.get('name')).trim(),
    land: `${String(fd.get('land')).trim()} (${acres} Acres)`,
    acres,
    season: String(fd.get('season')),
    production: Number(fd.get('production')),
    status: String(fd.get('status') || 'Growing'),
    profit: Number(fd.get('profit')),
  };
  if (editId) {
    const existing = state.crops.find((x) => x.id === editId);
    if (existing) Object.assign(existing, payload);
    showToast(`Updated ${payload.name}`);
  } else {
    state.crops.push({ id: nextId(state.crops, 'CRP-'), ...payload });
    showToast('Crop record added');
  }
  saveState(state);
  closeModal();
  render();
}

function toggleCropStatus(id) {
  const c = state.crops.find((x) => x.id === id);
  if (!c) return;
  c.status = c.status === 'Harvested' ? 'Growing' : 'Harvested';
  saveState(state);
  showToast(`${c.name} marked as ${c.status}`);
  render();
}

function nextOrderId() {
  return nextId(state.loomOrders, 'ORD-');
}

function submitLoomOrder(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const customer = String(fd.get('customer')).trim();
  const meters = Number(fd.get('meters'));
  const amount = Number(fd.get('amount'));
  const status = String(fd.get('status'));
  const last = state.monthlySeries[state.monthlySeries.length - 1];
  if (editId) {
    const existing = state.loomOrders.find((x) => x.id === editId);
    if (existing) {
      const oldMeters = Number(existing.meters || 0);
      const wasPaid = existing.status === 'Paid';
      existing.customer = customer;
      existing.meters = meters;
      existing.amount = amount;
      existing.status = status;
      if (last) last.loomMeters = Math.max(0, Number(last.loomMeters || 0) - oldMeters + meters);
      if (!wasPaid && status === 'Paid') {
        const today = new Date().toISOString().slice(0, 10);
        state.transactions.unshift({
          id: nextTxId(),
          date: today,
          displayDate: formatShortDate(today),
          business: 'power-loom',
          category: 'Cloth Order',
          description: `Payment received: ${customer} (${existing.id})`,
          method: 'Bank Transfer',
          type: 'income',
          amount,
          isOrderSettlement: true,
          isUserAdded: true,
        });
      }
      showToast(`Order ${existing.id} updated`);
    }
  } else {
    const id = nextOrderId();
    state.loomOrders.unshift({ id, customer, meters, status, amount });
    if (last) last.loomMeters = Number(last.loomMeters || 0) + meters;
    if (status === 'Paid') {
      const today = new Date().toISOString().slice(0, 10);
      state.transactions.unshift({
        id: nextTxId(),
        date: today,
        displayDate: formatShortDate(today),
        business: 'power-loom',
        category: 'Cloth Order',
        description: `${customer} (${id})`,
        method: 'Bank Transfer',
        type: 'income',
        amount,
        isOrderSettlement: true,
        isUserAdded: true,
      });
    }
    showToast(`Order ${id} saved`);
  }
  saveState(state);
  closeModal();
  render();
}

function markOrderPaid(id) {
  const o = state.loomOrders.find((x) => x.id === id);
  if (!o || o.status === 'Paid') return;
  o.status = 'Paid';
  const today = new Date().toISOString().slice(0, 10);
  state.transactions.unshift({
    id: nextTxId(),
    date: today,
    displayDate: formatShortDate(today),
    business: 'power-loom',
    category: 'Cloth Order',
    description: `Payment received: ${o.customer} (${o.id})`,
    method: 'Bank Transfer',
    type: 'income',
    amount: o.amount,
    isOrderSettlement: true,
    isUserAdded: true,
  });
  saveState(state);
  showToast(`${o.id} marked Paid`);
  render();
}

function submitGoal(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const editId = String(fd.get('editId') || '').trim();
  const payload = {
    name: String(fd.get('name')).trim(),
    target: Number(fd.get('target')),
    saved: Number(fd.get('saved')),
    due: String(fd.get('due')).trim(),
  };
  if (editId) {
    const existing = state.savingsGoals.find((x) => x.id === editId);
    if (existing) Object.assign(existing, payload);
    showToast(`Updated ${payload.name}`);
  } else {
    state.savingsGoals.push({ id: nextId(state.savingsGoals, 'SAV-'), ...payload });
    showToast('Savings goal created');
  }
  saveState(state);
  closeModal();
  render();
}

function contributeGoal(id, amount) {
  const g = state.savingsGoals.find((x) => x.id === id);
  if (!g) return;
  g.saved = Math.min(g.target, Number(g.saved) + amount);
  saveState(state);
  showToast(`Added ${formatINR(amount)} to ${g.name}`);
  render();
}

function resetDemoData() {
  if (!confirm('Clear ALL saved records from this browser? This cannot be undone.')) return;
  const keepLang = state.lang;
  const keepDark = state.darkMode;
  state = createInitialState();
  state.lang = keepLang;
  state.darkMode = keepDark;
  state.loggedIn = true;
  saveState(state);
  showToast('All data cleared — fresh ledger ready');
  render();
}

/* ==================== RENDER ENGINE ==================== */
function getPageBody(route) {
  switch (route) {
    case 'home': return renderHome();
    case 'animals': return renderAnimals();
    case 'agriculture': return renderAgriculture();
    case 'power-loom': return renderPowerLoom();
    case 'history': return renderHistory();
    case 'reports': return renderReports();
    case 'savings': return renderSavings();
    case 'members': return renderMembers();
    case 'settings': return renderSettings();
    case 'dashboard':
    default: return renderDashboard();
  }
}

function renderMainOnly() {
  const main = document.querySelector('#app main');
  if (!main || currentRoute === 'splash' || currentRoute === 'login') return render();
  main.innerHTML = getPageBody(currentRoute);
}

function render() {
  applyTheme();
  const app = document.getElementById('app');
  if (!app) return;
  if (currentRoute === 'splash') {
    app.innerHTML = renderSplash();
  } else if (currentRoute === 'login') {
    app.innerHTML = renderLogin();
  } else {
    app.innerHTML = renderShell(getPageBody(currentRoute));
  }
}

window.addEventListener('hashchange', () => {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').trim();
  const next = getRouteFromHash();
  currentRoute = next;
  if (raw && raw !== next) {
    history.replaceState(null, '', '#' + next);
  }
  mobileDrawerOpen = false;
  notifOpen = false;
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    if (notifOpen || mobileDrawerOpen) {
      notifOpen = false;
      mobileDrawerOpen = false;
      render();
    }
  }
});

// Boot
render();
