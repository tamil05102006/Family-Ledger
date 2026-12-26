/* FAMILY LEDGER — Fresh Empty Data, Localization (EN / தமிழ்), and Persistence */

const FL_STORAGE_KEY = 'family_ledger_state_v2';
const FL_LEGACY_KEYS = ['family_ledger_state_v1'];

const FL_I18N = {
  en: {
    brand_sub: 'Smart Accounts',
    brand_sub_splash: 'Smart Family Accounts',
    sample_data: 'Fresh Ledger',
    nav_dashboard: 'Dashboard',
    nav_home: 'Home',
    nav_animals: 'Animals',
    nav_agriculture: 'Agriculture',
    nav_loom: 'Power Loom',
    nav_add: 'Add Transaction',
    nav_history: 'Transaction History',
    nav_reports: 'Reports',
    nav_savings: 'Savings',
    nav_members: 'Family Members',
    nav_settings: 'Settings',
    nav_logout: 'Logout',
    search_placeholder: 'Search transactions, categories, or IDs...',
    role_admin: 'Family Admin',

    // Splash
    splash_badge: 'Home • Animals • Agriculture • Power Loom',
    splash_title: 'Our Family. Our Businesses. Our Accounts.',
    splash_subtitle:
      'A unified financial ledger built for every generation—track household expenses, dairy milk sales, crop harvests, and power loom orders in English or தமிழ்.',
    splash_cta: 'Get Started',
    splash_hint: 'Switch between English & தமிழ் anytime',
    splash_ledgers: '4 Integrated Ledgers',
    splash_clarity: '100% Family Clarity',
    splash_footer: 'FAMILY LEDGER — Smart Family Income & Expense Management System',

    // Login
    login_panel_title: 'One ledger for every family venture',
    login_panel_sub:
      'Securely access daily cashflows across Home, Livestock & Dairy, Agriculture, and Power Loom operations.',
    login_panel_role: 'Role-based Family Access',
    login_title: 'Sign in to Family Ledger',
    login_subtitle: 'Enter your Gmail ID and password to continue.',
    login_email: 'Gmail ID',
    login_email_placeholder: 'yourname@gmail.com',
    login_password: 'Password',
    login_remember: 'Remember me',
    login_forgot: 'Forgot password?',
    login_btn: 'Sign in with Gmail',
    login_or: 'or',
    login_google: 'Continue with Google',
    login_demo: 'Local browser workspace • Start fresh with your own records',

    // Dashboard
    dash_title: 'Family Financial Dashboard',
    dash_subtitle: 'Combined overview across Home, Animals, Agriculture & Power Loom',
    btn_add_tx: 'Add Transaction',
    btn_voice: 'Voice Entry',
    btn_export: 'Export Report',
    kpi_income: 'Total Family Income',
    kpi_expense: 'Total Family Expenses',
    kpi_balance: 'Total Family Balance',
    kpi_savings: 'Total Savings',
    today_income: "Today's Income",
    today_expense: "Today's Expenses",
    month_income: 'Monthly Income',
    month_expense: 'Monthly Expenses',
    biz_overview: 'Business-wise Overview',
    biz_home: 'Home',
    biz_animals: 'Animals',
    biz_agri: 'Agriculture',
    biz_loom: 'Power Loom',
    income: 'Income',
    expenses: 'Expenses',
    balance: 'Balance',
    net_profit: 'Net Profit',
    recent_tx: 'Recent Transactions',
    view_all: 'View All',
    pending_payments: 'Pending Payments',
    due_label: 'Due',
    mark_paid: 'Mark Paid',

    // Table headers
    th_date: 'Date',
    th_business: 'Business',
    th_category: 'Category',
    th_desc: 'Description',
    th_method: 'Method',
    th_amount: 'Amount',
    th_action: 'Action',

    // Home
    home_title: 'Home Management — வீடு',
    home_sub: 'Household income, monthly bills, and family living expenses',
    btn_add_income: 'Add Income',
    btn_add_expense: 'Add Expense',
    income_categories: 'Income Categories',
    expense_categories: 'Expense Categories',

    // Animals
    animals_title: 'Animals & Dairy Management — கால்நடைகள்',
    animals_sub: 'Livestock inventory, daily milk production, and dairy sales accounts',
    btn_add_milk: 'Add Milk Sales',
    btn_add_animal: 'Add Animal',

    // Agriculture
    agri_title: 'Agriculture Management — விவசாயம்',
    agri_sub: 'Land plots, seasonal crops, harvest yields, seeds, fertilizer & labour costs',
    btn_add_crop: 'Add Crop',

    // Power Loom
    loom_title: 'Power Loom Management — விசைத்தறி',
    loom_sub: 'Cloth production metres, yarn consumption, loom expenses & customer orders',
    btn_add_prod: 'Add Production',
  },
  ta: {
    brand_sub: 'ஸ்மார்ட் கணக்குகள்',
    brand_sub_splash: 'ஸ்மார்ட் குடும்ப கணக்குகள்',
    sample_data: 'புதிய பதிவேடு',
    nav_dashboard: 'முகப்பு பலகை',
    nav_home: 'வீடு',
    nav_animals: 'கால்நடைகள்',
    nav_agriculture: 'விவசாயம்',
    nav_loom: 'விசைத்தறி',
    nav_add: 'பரிவர்த்தனை சேர்க்க',
    nav_history: 'பரிவர்த்தனை வரலாறு',
    nav_reports: 'அறிக்கைகள்',
    nav_savings: 'சேமிப்பு',
    nav_members: 'குடும்ப உறுப்பினர்கள்',
    nav_settings: 'அமைப்புகள்',
    nav_logout: 'வெளியேறு',
    search_placeholder: 'பரிவர்த்தனை, வகை அல்லது ID தேடுக...',
    role_admin: 'குடும்ப நிர்வாகி',

    splash_badge: 'வீடு • கால்நடைகள் • விவசாயம் • விசைத்தறி',
    splash_title: 'நமது குடும்பம். நமது தொழில்கள். நமது கணக்குகள்.',
    splash_subtitle:
      'குடும்ப செலவுகள், பால் விற்பனை, விவசாய அறுவடை மற்றும் விசைத்தறி கணக்குகளை எளிமையாக நிர்வகிக்க உதவும் குடும்ப நிதிப் பதிவேடு.',
    splash_cta: 'தொடங்குங்கள்',
    splash_hint: 'எப்போது வேண்டுமானாலும் தமிழ் / English மாற்றலாம்',
    splash_ledgers: '4 ஒருங்கிணைந்த பதிவேடுகள்',
    splash_clarity: '100% குடும்ப தெளிவு',
    splash_footer: 'FAMILY LEDGER — ஸ்மார்ட் குடும்ப வரவு & செலவு மேலாண்மை அமைப்பு',

    login_panel_title: 'அனைத்து குடும்ப தொழில்களுக்கும் ஒரே பதிவேடு',
    login_panel_sub:
      'வீடு, கால்நடை & பால், விவசாயம் மற்றும் விசைத்தறி வரவு செலவுகளை பாதுகாப்பாக பார்க்கலாம்.',
    login_panel_role: 'பாதுகாப்பான குடும்ப அணுகல்',
    login_title: 'குடும்பப் பதிவேட்டில் உள்நுழையவும்',
    login_subtitle: 'தொடர உங்கள் Gmail ID மற்றும் கடவுச்சொல்லை உள்ளிடவும்.',
    login_email: 'ஜிமெயில் ஐடி (Gmail ID)',
    login_email_placeholder: 'yourname@gmail.com',
    login_password: 'கடவுச்சொல்',
    login_remember: 'என்னை நினைவில் கொள்க',
    login_forgot: 'கடவுச்சொல் மறந்ததா?',
    login_btn: 'Gmail மூலம் உள்நுழையவும்',
    login_or: 'அல்லது',
    login_google: 'Google மூலம் தொடரவும்',
    login_demo: 'உங்கள் சொந்த குடும்ப கணக்குகளுடன் புதியதாக தொடங்குங்கள்',

    dash_title: 'குடும்ப நிதி முகப்பு பலகை',
    dash_subtitle: 'வீடு, கால்நடைகள், விவசாயம் & விசைத்தறி ஒருங்கிணைந்த பார்வை',
    btn_add_tx: 'பரிவர்த்தனை சேர்க்க',
    btn_voice: 'குரல் பதிவு',
    btn_export: 'அறிக்கை பதிவிறக்கம்',
    kpi_income: 'மொத்த குடும்ப வரவு',
    kpi_expense: 'மொத்த குடும்ப செலவு',
    kpi_balance: 'மொத்த குடும்ப இருப்பு',
    kpi_savings: 'மொத்த சேமிப்பு',
    today_income: 'இன்றைய வரவு',
    today_expense: 'இன்றைய செலவு',
    month_income: 'மாதாந்திர வரவு',
    month_expense: 'மாதாந்திர செலவு',
    biz_overview: 'தொழில் வாரியான பார்வை',
    biz_home: 'வீடு',
    biz_animals: 'கால்நடைகள்',
    biz_agri: 'விவசாயம்',
    biz_loom: 'விசைத்தறி',
    income: 'வரவு',
    expenses: 'செலவு',
    balance: 'இருப்பு',
    net_profit: 'நிகர லாபம்',
    recent_tx: 'சமீபத்திய பரிவர்த்தனைகள்',
    view_all: 'அனைத்தையும் பார்',
    pending_payments: 'நிலுவைத் தொகைகள்',
    due_label: 'நிலுவை',
    mark_paid: 'செலுத்தப்பட்டது',

    th_date: 'தேதி',
    th_business: 'தொழில்',
    th_category: 'வகை',
    th_desc: 'விவரம்',
    th_method: 'முறை',
    th_amount: 'தொகை',
    th_action: 'செயல்',

    home_title: 'வீடு மேலாண்மை — Home',
    home_sub: 'வீட்டு வரவு, மாதாந்திர கட்டணங்கள் மற்றும் குடும்ப செலவுகள்',
    btn_add_income: 'வரவு சேர்க்க',
    btn_add_expense: 'செலவு சேர்க்க',
    income_categories: 'வரவு வகைகள்',
    expense_categories: 'செலவு வகைகள்',

    animals_title: 'கால்நடை & பால் மேலாண்மை — Animals',
    animals_sub: 'கால்நடை விவரம், தினசரி பால் உற்பத்தி மற்றும் விற்பனைக் கணக்குகள்',
    btn_add_milk: 'பால் விற்பனை சேர்க்க',
    btn_add_animal: 'கால்நடை சேர்க்க',

    agri_title: 'விவசாய மேலாண்மை — Agriculture',
    agri_sub: 'நிலம், பருவகால பயிர்கள், அறுவடை, விதை, உரம் & கூலி செலவுகள்',
    btn_add_crop: 'பயிர் சேர்க்க',

    loom_title: 'விசைத்தறி மேலாண்மை — Power Loom',
    loom_sub: 'துணி உற்பத்தி மீட்டர்கள், நூல் பயன்பாடு, செலவுகள் & வாடிக்கையாளர் ஆர்டர்கள்',
    btn_add_prod: 'உற்பத்தி சேர்க்க',
  },
};

function createRecentMonths() {
  const out = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      income: 0,
      expenses: 0,
      balance: 0,
      loomMeters: 0,
    });
  }
  return out;
}

function createInitialState() {
  return {
    lang: 'en',
    darkMode: false,
    loggedIn: false,
    user: {
      name: 'Family Admin',
      email: '',
      username: '',
      role: 'Family Admin',
      avatar: '',
    },
    fyBase: {
      income: 0,
      expenses: 0,
    },
    todayBase: {
      income: 0,
      expenses: 0,
    },
    venturesBase: {
      home: { income: 0, expenses: 0 },
      animals: { income: 0, expenses: 0 },
      agriculture: { income: 0, expenses: 0 },
      'power-loom': { income: 0, expenses: 0 },
    },
    homeCategories: {
      income: { Salary: 0, Rent: 0, 'Other Income': 0 },
      expenses: {
        Grocery: 0,
        Electricity: 0,
        Water: 0,
        Medical: 0,
        Education: 0,
        Travel: 0,
        'House Maint.': 0,
        'Other Expenses': 0,
      },
    },
    monthlySeries: createRecentMonths(),
    transactions: [],
    pendingPayments: [],
    animals: [],
    milkWeek: [
      { day: 'Mon', prod: 0, sold: 0 },
      { day: 'Tue', prod: 0, sold: 0 },
      { day: 'Wed', prod: 0, sold: 0 },
      { day: 'Thu', prod: 0, sold: 0 },
      { day: 'Fri', prod: 0, sold: 0 },
      { day: 'Sat', prod: 0, sold: 0 },
      { day: 'Sun', prod: 0, sold: 0 },
    ],
    crops: [],
    agriExpenses: { seedsFertilizer: 0, labour: 0 },
    loomOrders: [],
    loomStats: {
      dailyProd: 0,
      yarnKg: 0,
      electricity: 0,
      labour: 0,
      maintenance: 0,
      activeLooms: 0,
    },
    savingsGoals: [],
    members: [],
    notifications: [],
  };
}

function loadState() {
  try {
    FL_LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    const raw = localStorage.getItem(FL_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(FL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function formatINR(amount, signed = false) {
  const n = Number(amount) || 0;
  const abs = Math.abs(Math.round(n));
  const formatted = new Intl.NumberFormat('en-IN').format(abs);
  if (abs === 0) return '₹0';
  if (signed) {
    return (n > 0 ? '+₹' : '-₹') + formatted;
  }
  return (n < 0 ? '-₹' : '₹') + formatted;
}

function formatShortDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function businessLabel(key, lang = 'en') {
  const map = {
    home: lang === 'ta' ? 'வீடு' : 'Home',
    animals: lang === 'ta' ? 'கால்நடைகள்' : 'Animals',
    agriculture: lang === 'ta' ? 'விவசாயம்' : 'Agriculture',
    'power-loom': lang === 'ta' ? 'விசைத்தறி' : 'Power Loom',
  };
  return map[key] || key;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function exportTransactionsCSV(transactions) {
  const headers = ['ID', 'Date', 'Business', 'Category', 'Description', 'Method', 'Type', 'Amount (INR)'];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    businessLabel(tx.business, 'en'),
    tx.category,
    `"${String(tx.description).replace(/"/g, '""')}"`,
    tx.method,
    tx.type,
    tx.type === 'expense' ? -Math.abs(tx.amount) : Math.abs(tx.amount),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `family-ledger-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
