// Main Application Controller
let transactions = [];
let editingTxId = null;
let expensesChart = null;
let monthlyTrendChart = null;
let selectedBankName = null;

// Settings defaults
let currentLanguage = localStorage.getItem('appLang') || 'en';
let monthlyBudgetLimit = parseFloat(localStorage.getItem('budgetLimit')) || 10000;

// DOM Helper
const q = id => document.getElementById(id);

// Format currency
const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  const formatted = num.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return `₹${formatted}`;
};

// Format number to 3 decimal places matching the mockup style
const formatAmountStr = (amount, type) => {
  const num = Number(amount || 0);
  const formatted = num.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  return `${type === 'income' ? '+' : '-'}${formatted}`;
};

// ==========================================
// TRANSLATION SYSTEM DICTIONARY
// ==========================================
const TRANSLATIONS = {
  en: {
    menuDashboard: "Dashboard",
    menuExpenses: "Expenses",
    menuAssistant: "AI Copilot",
    menuSettings: "Settings",
    dashboardTitle: "Dashboard",
    dashboardSubtitle: "Financial Twin Overview",
    healthTitle: "Financial Health Score",
    healthDesc: "Based on your savings ratio, mood patterns, and budget limits.",
    smartInsightsTitle: "Smart Insights",
    patternsTitle: "Spending Patterns",
    trendTitle: "Monthly Spending Trend",
    expensesTitle: "Expenses",
    settingsTitle: "Settings",
    settingsSubtitle: "Manage preferences, budgets, and language",
    settingsBudget: "Monthly Spending Budget (₹)",
    settingsLanguage: "App Language",
    btnSaveSettings: "Save Settings",
    btnResetData: "Reset All Application Data",
    breakdownTitle: "Where does your money go?",
    budgetTrackerTitle: "Budget Tracker",
    tipsTitle: "Save more money",
    tipsDesc: "Minimize variable food outflow, build emergency reserves, and delay impulse buys.",
    btnViewTips: "VIEW TIPS",
    lblThemeToggle: "Theme Mode",
    formType: "Transaction Type",
    formCategory: "Category",
    formTitle: "Transaction Title",
    formAmount: "Amount (₹)",
    formDate: "Date",
    formMood: "Your Mood during spending",
    formNote: "Note (Optional)"
  },
  ml: { // Malayalam
    menuDashboard: "ഡാഷ്‌ബോർഡ്",
    menuExpenses: "ചെലവുകൾ",
    menuAssistant: "എഐ കോപൈലറ്റ്",
    menuSettings: "ക്രമീകരണങ്ങൾ",
    dashboardTitle: "ഡാഷ്‌ബോർഡ്",
    dashboardSubtitle: "ധനകാര്യ വിവരണം",
    healthTitle: "ധനകാര്യ ആരോഗ്യ സ്കോർ",
    healthDesc: "നിങ്ങളുടെ സമ്പാദ്യ നിരക്ക്, മാനസീകാവസ്ഥ, ബജറ്റ് പരിധികൾ എന്നിവ അടിസ്ഥാനമാക്കി.",
    smartInsightsTitle: "സ്മാർട്ട് സ്ഥിതിവിവരങ്ങൾ",
    patternsTitle: "ചെലവഴിക്കൽ രീതികൾ",
    trendTitle: "പ്രതിമാസ ചെലവ് പ്രവണത",
    expensesTitle: "ചെലവുകൾ",
    settingsTitle: "ക്രമീകരണങ്ങൾ",
    settingsSubtitle: "ബജറ്റും ഭാഷയും നിയന്ത്രിക്കുക",
    settingsBudget: "പ്രതിമാസ ബജറ്റ് (₹)",
    settingsLanguage: "ആപ്പ് ഭാഷ",
    btnSaveSettings: "ക്രമീകരണങ്ങൾ സംരക്ഷിക്കുക",
    btnResetData: "എല്ലാ ഡാറ്റയും റീസെറ്റ് ചെയ്യുക",
    breakdownTitle: "നിങ്ങളുടെ പണം എങ്ങോട്ട് പോകുന്നു?",
    budgetTrackerTitle: "ബജറ്റ് ട്രാക്കർ",
    tipsTitle: "കൂടുതൽ പണം സംരക്ഷിക്കുക",
    tipsDesc: "ചെലവുകൾ കുറച്ച് കൂടുതൽ സമ്പാദ്യമുണ്ടാക്കാനുള്ള ലളിതമായ വഴികൾ കണ്ടെത്തുക.",
    btnViewTips: "ടിപ്പുകൾ കാണുക",
    lblThemeToggle: "തീം മോഡ്",
    formType: "ഇടപാട് തരം",
    formCategory: "വിഭാഗം",
    formTitle: "ഇടപാട് നാമം",
    formAmount: "തുക (₹)",
    formDate: "തീയതി",
    formMood: "മാനസികാവസ്ഥ",
    formNote: "കുറിപ്പ് (ഓപ്ഷണൽ)"
  },
  hi: { // Hindi
    menuDashboard: "डैशबोर्ड",
    menuExpenses: "खर्चे",
    menuAssistant: "एआई कोपायलट",
    menuSettings: "सेटिंग्स",
    dashboardTitle: "डैशबोर्ड",
    dashboardSubtitle: "वित्तीय अवलोकन",
    healthTitle: "वित्तीय स्वास्थ्य स्कोर",
    healthDesc: "आपके बचत अनुपात, मनोदशा और बजट सीमाओं के आधार पर।",
    smartInsightsTitle: "स्मार्ट अंतर्दृष्टि",
    patternsTitle: "खर्च के पैटर्न",
    trendTitle: "मासिक खर्च का रुझान",
    expensesTitle: "खर्चे",
    settingsTitle: "सेटिंग्स",
    settingsSubtitle: "प्राथमिकताएं, बजट और भाषा प्रबंधित करें",
    settingsBudget: "मासिक खर्च बजट (₹)",
    settingsLanguage: "ऐप की भाषा",
    btnSaveSettings: "सेटिंग्स सहेजें",
    btnResetData: "सभी डेटा रीसेट करें",
    breakdownTitle: "आपका पैसा कहाँ जाता है?",
    budgetTrackerTitle: "बजट ट्रैकर",
    tipsTitle: "अधिक पैसे बचाएं",
    tipsDesc: "खर्चों को कम करने और बचत को बढ़ाने के आसान सुझाव खोजें।",
    btnViewTips: "सुझाव देखें",
    lblThemeToggle: "थीम मोड",
    formType: "लेनदेन का प्रकार",
    formCategory: "श्रेणी",
    formTitle: "शीर्षक",
    formAmount: "राशि (₹)",
    formDate: "तारीख",
    formMood: "मनोदशा",
    formNote: "टिप्पणी (वैकल्पिक)"
  },
  fr: { // French
    menuDashboard: "Tableau de bord",
    menuExpenses: "Dépenses",
    menuAssistant: "Co-pilote IA",
    menuSettings: "Paramètres",
    dashboardTitle: "Tableau de bord",
    dashboardSubtitle: "Aperçu de votre jumeau financier",
    healthTitle: "Score de santé financière",
    healthDesc: "Basé sur votre taux d'épargne, vos humeurs et vos limites budgétaires.",
    smartInsightsTitle: "Analyses intelligentes",
    patternsTitle: "Habitudes de dépenses",
    trendTitle: "Tendance des dépenses mensuelles",
    expensesTitle: "Dépenses",
    settingsTitle: "Paramètres",
    settingsSubtitle: "Gérer les préférences, les budgets et la langue",
    settingsBudget: "Budget mensuel (₹)",
    settingsLanguage: "Langue de l'application",
    btnSaveSettings: "Sauvegarder",
    btnResetData: "Réinitialiser toutes les données",
    breakdownTitle: "Où va votre argent ?",
    budgetTrackerTitle: "Suivi budgétaire",
    tipsTitle: "Économiser plus d'argent",
    tipsDesc: "Découvrez des conseils simples pour réduire vos dépenses.",
    btnViewTips: "VOIR LES CONSEILS",
    lblThemeToggle: "Mode Thème",
    formType: "Type de transaction",
    formCategory: "Catégorie",
    formTitle: "Titre de transaction",
    formAmount: "Montant (₹)",
    formDate: "Date",
    formMood: "Votre humeur",
    formNote: "Note (Optionnel)"
  },
  de: { // German
    menuDashboard: "Dashboard",
    menuExpenses: "Ausgaben",
    menuAssistant: "KI Kopilot",
    menuSettings: "Einstellungen",
    dashboardTitle: "Dashboard",
    dashboardSubtitle: "Finanz-Zwilling Übersicht",
    healthTitle: "Finanz-Gesundheitswert",
    healthDesc: "Basierend auf Sparquote, Stimmungsmustern und Budgetgrenzen.",
    smartInsightsTitle: "Intelligente Einblicke",
    patternsTitle: "Konsummuster",
    trendTitle: "Monatlicher Ausgabentrend",
    expensesTitle: "Ausgaben",
    settingsTitle: "Einstellungen",
    settingsSubtitle: "Präferenzen, Budgets und Sprache verwalten",
    settingsBudget: "Monatliches Budget (₹)",
    settingsLanguage: "App-Sprache",
    btnSaveSettings: "Einstellungen speichern",
    btnResetData: "Alle Daten zurücksetzen",
    breakdownTitle: "Wohin geht Ihr Geld?",
    budgetTrackerTitle: "Budget-Tracker",
    tipsTitle: "Mehr Geld sparen",
    tipsDesc: "Finden Sie einfache Wege, um Ihre Ausgaben zu reduzieren.",
    btnViewTips: "TIPPS ANZEIGEN",
    lblThemeToggle: "Design-Modus",
    formType: "Transaktionstyp",
    formCategory: "Kategorie",
    formTitle: "Transaktionstitel",
    formAmount: "Betrag (₹)",
    formDate: "Datum",
    formMood: "Ihre Stimmung",
    formNote: "Notiz (Optional)"
  }
};

function translateUI() {
  const dict = TRANSLATIONS[currentLanguage] || TRANSLATIONS['en'];
  
  // Sidebar items
  if (q('lblMenuDashboard')) q('lblMenuDashboard').textContent = dict.menuDashboard;
  if (q('lblMenuExpenses')) q('lblMenuExpenses').textContent = dict.menuExpenses;
  if (q('lblMenuSettings')) q('lblMenuSettings').textContent = dict.menuSettings;
  if (q('lblThemeToggle')) q('lblThemeToggle').textContent = dict.lblThemeToggle;
  
  // Dashboard view items
  if (q('lblDashboardTitle')) q('lblDashboardTitle').textContent = dict.dashboardTitle;
  if (q('lblDashboardSubtitle')) q('lblDashboardSubtitle').textContent = dict.dashboardSubtitle;
  if (q('lblHealthTitle')) q('lblHealthTitle').textContent = dict.healthTitle;
  if (q('lblHealthDesc')) q('lblHealthDesc').textContent = dict.healthDesc;
  if (q('lblSmartInsightsTitle')) q('lblSmartInsightsTitle').textContent = dict.smartInsightsTitle;
  if (q('lblPatternsTitle')) q('lblPatternsTitle').textContent = dict.patternsTitle;
  if (q('lblTrendTitle')) q('lblTrendTitle').textContent = dict.trendTitle;
  
  // Expenses view
  if (q('lblExpensesTitle')) q('lblExpensesTitle').textContent = dict.expensesTitle;
  
  // Assistant Widget Header
  if (q('lblAssistantHeader')) q('lblAssistantHeader').textContent = dict.menuAssistant || "AI Copilot";
  
  // Settings view
  if (q('lblSettingsTitle')) q('lblSettingsTitle').textContent = dict.settingsTitle;
  if (q('lblSettingsSubtitle')) q('lblSettingsSubtitle').textContent = dict.settingsSubtitle;
  if (q('lblSettingsBudget')) q('lblSettingsBudget').textContent = dict.settingsBudget;
  if (q('lblSettingsLanguage')) q('lblSettingsLanguage').textContent = dict.settingsLanguage;
  if (q('saveSettingsBtn')) q('saveSettingsBtn').textContent = dict.btnSaveSettings;
  if (q('clearBtn')) q('clearBtn').textContent = dict.btnResetData;
  
  // Right Column elements
  if (q('lblBreakdownTitle')) q('lblBreakdownTitle').textContent = dict.breakdownTitle;
  if (q('lblBudgetTrackerTitle')) q('lblBudgetTrackerTitle').textContent = dict.budgetTrackerTitle;
  if (q('lblTipsTitle')) q('lblTipsTitle').textContent = dict.tipsTitle;
  if (q('lblTipsDesc')) q('lblTipsDesc').textContent = dict.tipsDesc;
  if (q('viewTipsBtn')) q('viewTipsBtn').textContent = dict.btnViewTips;

  // Form label elements
  if (q('lblFormType')) q('lblFormType').textContent = dict.formType;
  if (q('lblFormCategory')) q('lblFormCategory').textContent = dict.formCategory;
  if (q('lblFormTitle')) q('lblFormTitle').textContent = dict.formTitle;
  if (q('lblFormAmount')) q('lblFormAmount').textContent = dict.formAmount;
  if (q('lblFormDate')) q('lblFormDate').textContent = dict.formDate;
  if (q('lblFormMood')) q('lblFormMood').textContent = dict.formMood;
  if (q('lblFormNote')) q('lblFormNote').textContent = dict.formNote;
}

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'success') {
  const container = q('toastContainer');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = '✓';
  if (type === 'error') icon = '✗';
  if (type === 'info') icon = 'ℹ';
  
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}

// ==========================================
// DRAWER (ADD/EDIT FORM) CONTROLLER
// ==========================================
function openDrawer(mode = 'add') {
  if (mode === 'add') {
    q('drawerTitle').textContent = 'New Transaction';
    q('addBtn').textContent = 'Save Transaction';
    q('cancelEditBtn').style.display = 'none';
    
    q('title').value = '';
    q('amount').value = '';
    q('category').value = 'Food';
    q('type').value = 'expense';
    q('date').valueAsDate = new Date();
    q('mood').value = 'Normal';
    q('note').value = '';
  } else {
    q('drawerTitle').textContent = 'Edit Transaction';
    q('addBtn').textContent = 'Update Transaction';
    q('cancelEditBtn').style.display = 'inline-flex';
  }
}

function closeDrawer() {
  editingTxId = null;
  openDrawer('add');
  const card = q('transactionFormCard');
  if (card) card.classList.add('collapsed');
}

// Bind drawer controls
q('cancelEditBtn').onclick = closeDrawer;

// ==========================================
// API SYNCHRONISATION & DATA FETCHING
// ==========================================
async function loadTransactions() {
  try {
    const res = await API.getExpenses();
    if (res && !res.error) {
      transactions = res.data || [];
    } else {
      showToast(res.error || 'Failed to fetch transactions.', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast('Failed to connect to the backend server.', 'error');
  }
}

// ==========================================
// CRUD OPERATIONS
// ==========================================
async function saveTransaction() {
  const type = q('type').value;
  const category = q('category').value;
  const title = q('title').value.trim();
  const amount = parseFloat(q('amount').value);
  const date = q('date').value;
  const mood = q('mood').value;
  const note = q('note').value.trim();

  if (!title) {
    showToast('Transaction title is compulsory.', 'error');
    q('title').focus();
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showToast('Amount must be a positive number.', 'error');
    q('amount').focus();
    return;
  }
  if (!date) {
    showToast('Date is compulsory.', 'error');
    q('date').focus();
    return;
  }

  const payload = { title, amount, category, date, note, type, mood };

  if (editingTxId !== null) {
    const existingTx = transactions.find(t => Number(t.id) === Number(editingTxId));
    if (existingTx && existingTx.time) {
      payload.time = existingTx.time;
    }
  }

  try {
    let res;
    if (editingTxId !== null) {
      res = await API.updateExpense(editingTxId, payload);
    } else {
      res = await API.createExpense(payload);
    }

    if (res && !res.error) {
      showToast(editingTxId !== null ? 'Transaction updated successfully.' : 'Transaction saved successfully.', 'success');
      closeDrawer();
      await loadTransactions();
      render();
    } else {
      showToast(res.error || 'Validation failed.', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast('Error saving transaction.', 'error');
  }
}

async function editTx(id, e) {
  if (e) {
    if (e.target.closest('.tx-action-btn') || e.target.closest('.tx-actions')) {
      return;
    }
  }
  const tx = transactions.find(t => Number(t.id) === Number(id));
  if (!tx) return;

  editingTxId = id;
  q('title').value = tx.title;
  q('amount').value = tx.amount;
  q('category').value = tx.category || 'Shopping';
  q('type').value = tx.type || 'expense';
  q('date').value = tx.date;
  q('mood').value = tx.mood || 'Normal';
  q('note').value = tx.note || '';

  openDrawer('edit');
  const card = q('transactionFormCard');
  if (card) card.classList.remove('collapsed');
}

async function removeTx(id, e) {
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  if (!confirm('Are you sure you want to delete this transaction?')) return;

  try {
    const res = await API.deleteExpense(id);
    if (res && !res.error) {
      showToast('Transaction deleted successfully.', 'info');
      await loadTransactions();
      render();
    } else {
      showToast(res.error || 'Failed to delete transaction.', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast('Error deleting transaction.', 'error');
  }
}

// Clear all database transactions
q('clearBtn').onclick = async () => {
  if (!confirm('CRITICAL WARNING: This will completely delete ALL transactions. Are you sure?')) return;
  try {
    const res = await API.clearAllExpenses();
    if (res && !res.error) {
      showToast('All transaction records cleared.', 'info');
      await loadTransactions();
      render();
    } else {
      showToast(res.error || 'Failed to clear records.', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast('Error clearing data.', 'error');
  }
};

q('addBtn').onclick = saveTransaction;
q('openAddDrawerBtn').onclick = () => {
  const card = q('transactionFormCard');
  if (card) {
    if (!card.classList.contains('collapsed') && editingTxId === null) {
      card.classList.add('collapsed');
    } else {
      editingTxId = null;
      openDrawer('add');
      card.classList.remove('collapsed');
      q('title').focus();
    }
  }
};

// ==========================================
// VIEW SWITCHING (TABS)
// ==========================================
function bindViewSwitching() {
  document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
    item.onclick = (e) => {
      e.preventDefault();
      const targetView = item.getAttribute('data-view');
      
      document.querySelectorAll('.sidebar-menu .menu-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active'));
      
      const targetViewEl = q('view' + targetView.charAt(0).toUpperCase() + targetView.slice(1));
      if (targetViewEl) {
        targetViewEl.classList.add('active');
      }

      // Hide/Show right column sidebar
      const appLayout = document.querySelector('.app-layout');
      if (targetView === 'dashboard') {
        if (appLayout) appLayout.classList.remove('hide-right-sidebar');
        renderMonthlyTrendChart();
      } else {
        if (appLayout) appLayout.classList.add('hide-right-sidebar');
        if (targetView === 'expenses') {
          renderSpendingChart();
        }
      }
    };
  });
}

// ==========================================
// DYNAMIC FINANCIAL HEALTH & PATTERN DETECTION
// ==========================================
function updateFinancialIntelligence() {
  let score = 95;
  let totalIncome = 0;
  let totalExpense = 0;
  let stressedCount = 0;
  
  const categorySums = {
    'Food': 0, 'Transport': 0, 'Shopping': 0, 'Bills': 0, 'Entertainment': 0, 'Other': 0
  };

  transactions.forEach(t => {
    const amt = parseFloat(t.amount || 0);
    if (t.type === 'income') {
      totalIncome += amt;
    } else {
      totalExpense += amt;
      let cat = t.category;
      if (cat === 'Food & Drink' || cat === 'Food and Drinks') cat = 'Food';
      if (cat === 'Transportation') cat = 'Transport';
      
      if (categorySums.hasOwnProperty(cat)) categorySums[cat] += amt;
      
      if (t.mood === 'Stressed' || t.mood === 'Sad') {
        stressedCount++;
      }
    }
  });

  // Score Deductions
  if (totalExpense > monthlyBudgetLimit) {
    score -= 30;
  } else if (totalExpense > monthlyBudgetLimit * 0.8) {
    score -= 15;
  }

  score -= (stressedCount * 5);

  if (totalIncome > 0) {
    const savingsRatio = (totalIncome - totalExpense) / totalIncome;
    if (savingsRatio < 0) {
      score -= 20;
    } else if (savingsRatio < 0.2) {
      score -= 10;
    }
  } else {
    score -= 5;
  }

  score = Math.max(10, Math.min(100, score));

  // Render Gauge
  const scoreValEl = q('healthScoreVal');
  if (scoreValEl) scoreValEl.textContent = score;

  const circle = q('healthCircle');
  if (circle) {
    const offset = 283 - (score / 100) * 283;
    circle.style.strokeDashoffset = offset;
  }

  // Set health badge level
  const badge = q('healthLevelBadge');
  if (badge) {
    if (score >= 85) {
      badge.textContent = 'Excellent';
      badge.style.backgroundColor = 'var(--income-bg)';
      badge.style.color = 'var(--income)';
    } else if (score >= 70) {
      badge.textContent = 'Good';
      badge.style.backgroundColor = 'var(--income-bg)';
      badge.style.color = 'var(--income)';
    } else if (score >= 50) {
      badge.textContent = 'Average';
      badge.style.backgroundColor = 'var(--warning-bg)';
      badge.style.color = 'var(--warning)';
    } else {
      badge.textContent = 'Action Needed';
      badge.style.backgroundColor = 'var(--expense-bg)';
      badge.style.color = 'var(--expense)';
    }
  }

  // Smart Insights calculations
  let highestCategory = '';
  let highestAmount = 0;
  for (const cat in categorySums) {
    if (categorySums[cat] > highestAmount) {
      highestAmount = categorySums[cat];
      highestCategory = cat;
    }
  }

  const insightsEl = q('smartInsightsContent');
  if (insightsEl) {
    let insightText = '';
    if (highestAmount > 0) {
      insightText += `Your highest spending category is <strong>${highestCategory}</strong> with a total of ₹${highestAmount.toFixed(2)}. `;
    } else {
      insightText += 'No expense records found to generate insights. ';
    }
    
    if (totalExpense > monthlyBudgetLimit) {
      insightText += `⚠️ Critical: You exceeded your budget limit of ₹${monthlyBudgetLimit} by ₹${(totalExpense - monthlyBudgetLimit).toFixed(2)}!`;
    } else if (totalExpense > monthlyBudgetLimit * 0.8) {
      insightText += `Warning: You have utilized ${(totalExpense/monthlyBudgetLimit * 100).toFixed(0)}% of your monthly budget limit.`;
    } else {
      insightText += `Great work! You are currently within your budget safety limits.`;
    }
    insightsEl.innerHTML = `<p>${insightText}</p>`;
  }

  // Spending Pattern Detection calculations
  const patternsEl = q('spendingPatternsContent');
  if (patternsEl) {
    let patternText = '';
    
    let weekendExpense = 0;
    let weekdayExpense = 0;
    transactions.forEach(t => {
      if (t.type === 'expense' && t.date) {
        const d = new Date(t.date);
        const day = d.getDay();
        if (day === 0 || day === 6) {
          weekendExpense += parseFloat(t.amount);
        } else {
          weekdayExpense += parseFloat(t.amount);
        }
      }
    });

    const totalPatternExp = weekendExpense + weekdayExpense || 1;
    const weekendPercent = Math.round((weekendExpense / totalPatternExp) * 100);

    if (weekendPercent > 50) {
      patternText += `• Weekend spender: You layout <strong>${weekendPercent}%</strong> of your weekly expenses on weekends.<br/>`;
    } else {
      patternText += `• Consistent spender: Your weekly outflow is spread evenly across weekdays.<br/>`;
    }

    if (stressedCount > 0) {
      patternText += `• Emotional spending: <strong>${stressedCount}</strong> transaction(s) occurred while you were feeling Stressed/Sad. Try delaying purchase decisions by 24h when stressed.`;
    } else {
      patternText += '• Stable buying habits: No stress-related purchasing triggers detected.';
    }
    patternsEl.innerHTML = `<p style="line-height: 1.6;">${patternText}</p>`;
  }
}

// ==========================================
// SETTINGS CONTROLLER
// ==========================================
function loadSettings() {
  q('settingsBudget').value = monthlyBudgetLimit;
  q('settingsLanguage').value = currentLanguage;
  translateUI();
}

q('saveSettingsBtn').onclick = () => {
  const budgetVal = parseFloat(q('settingsBudget').value);
  const langVal = q('settingsLanguage').value;

  if (isNaN(budgetVal) || budgetVal <= 0) {
    showToast('Please enter a valid monthly budget.', 'error');
    return;
  }

  monthlyBudgetLimit = budgetVal;
  currentLanguage = langVal;

  localStorage.setItem('budgetLimit', budgetVal);
  localStorage.setItem('appLang', langVal);

  translateUI();
  render();
  showToast('Settings saved successfully.', 'success');
};

// ==========================================
// CHAT ASSISTANT ENGINE (ROBOT TWIN IN SIDEBAR)
// ==========================================
function appendChatMessage(sender, text) {
  const container = q('sidebarChatMessages');
  if (!container) return;
  const bubble = document.createElement('div');
  bubble.className = `sidebar-chat-bubble ${sender}`;
  bubble.innerHTML = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function processChat() {
  const inputEl = q('sidebarChatInput');
  const text = inputEl ? inputEl.value.trim() : '';
  if (!text) return;

  // Append user bubble
  appendChatMessage('user', text);
  if (inputEl) inputEl.value = '';

  setTimeout(() => {
    const query = text.toLowerCase();
    let reply = '';
    
    // Sum stats
    let totalSpent = 0;
    const catSums = { 'shopping': 0, 'food': 0, 'housing': 0, 'transport': 0, 'bills': 0, 'entertainment': 0, 'other': 0 };

    transactions.forEach(t => {
      if (t.type === 'expense') {
        const amt = parseFloat(t.amount || 0);
        totalSpent += amt;
        const cat = t.category.toLowerCase();
        if (cat.includes('food')) catSums['food'] += amt;
        else if (cat.includes('shop')) catSums['shopping'] += amt;
        else if (cat.includes('house') || cat.includes('housing')) catSums['housing'] += amt;
        else if (cat.includes('transport')) catSums['transport'] += amt;
        else if (cat.includes('bill')) catSums['bills'] += amt;
        else if (cat.includes('entertainment')) catSums['entertainment'] += amt;
        else catSums['other'] += amt;
      }
    });

    if (query.includes('budget')) {
      const percentage = Math.round((totalSpent / monthlyBudgetLimit) * 100);
      reply = `Your monthly budget is set to <strong>₹${monthlyBudgetLimit}</strong>. You have spent <strong>₹${totalSpent.toFixed(2)}</strong> so far, which is <strong>${percentage}%</strong> of your budget limit.`;
    } 
    else if (query.includes('health') || query.includes('score')) {
      const score = q('healthScoreVal') ? q('healthScoreVal').textContent : '90';
      const level = q('healthLevelBadge') ? q('healthLevelBadge').textContent : 'Excellent';
      reply = `Your current Financial Health Score is <strong>${score}/100</strong>, indicating <strong>${level}</strong> health. Try to minimize stress-spending to improve this score further.`;
    }
    else if (query.includes('shopping')) {
      reply = `You have spent <strong>₹${catSums['shopping'].toFixed(2)}</strong> on Shopping this month.`;
    }
    else if (query.includes('food') || query.includes('drink')) {
      reply = `Your total spending on Food is <strong>₹${catSums['food'].toFixed(2)}</strong>.`;
    }
    else if (query.includes('housing') || query.includes('rent') || query.includes('electricity')) {
      reply = `You have spent <strong>₹${catSums['housing'].toFixed(2)}</strong> on Housing.`;
    }
    else if (query.includes('transport')) {
      reply = `Your public transportation outflow is <strong>₹${catSums['transport'].toFixed(2)}</strong>.`;
    }
    else if (query.includes('bill')) {
      reply = `Your bills and utility payments total <strong>₹${catSums['bills'].toFixed(2)}</strong>.`;
    }
    else if (query.includes('entertainment') || query.includes('movie')) {
      reply = `Your leisure and entertainment expense sums up to <strong>₹${catSums['entertainment'].toFixed(2)}</strong>.`;
    }
    else if (query.includes('pattern') || query.includes('habit')) {
      const insight = q('spendingPatternsContent') ? q('spendingPatternsContent').innerHTML : '';
      reply = `Here are the pattern details extracted from your ledger: <br/>${insight}`;
    }
    else if (query.includes('spend') || query.includes('expense') || query.includes('total')) {
      reply = `Your total outflow recorded is <strong>₹${totalSpent.toFixed(2)}</strong>.`;
    }
    else if (query.includes('hello') || query.includes('hi') || query.includes('hey') || query.includes('robot')) {
      reply = `Hello! I am your AI Financial Copilot. Ask me anything about your categories (e.g. "How much did I spend on food?") or your budget limits!`;
    }
    else {
      reply = `I can analyze your spending database! Try asking queries like: <br/>• "What is my budget status?"<br/>• "How much did I spend on Shopping?"<br/>• "What is my health score?"`;
    }

    appendChatMessage('bot', reply);
  }, 600);
}

// Bind sidebar chat buttons
q('sidebarChatSendBtn').onclick = processChat;
q('sidebarChatInput').onkeydown = (e) => {
  if (e.key === 'Enter') processChat();
};

function initChatAssistant() {
  const container = q('sidebarChatMessages');
  if (!container) return;
  container.innerHTML = '';
  const greet = "Hello! I am your AI Financial Copilot. Ask me questions like: 'How much did I spend on Shopping?' or 'What is my health score?'";
  appendChatMessage('bot', greet);
}

// ==========================================
// DYNAMIC DATES & RENDER LINE CHART
// ==========================================
function updateDateRangeHeader() {
  const now = new Date();
  const monthName = now.toLocaleString('en-US', { month: 'long' });
  const lastDay = now.getDate();
  const year = now.getFullYear();
  const formattedDay = String(lastDay).padStart(2, '0');
  
  const dateRangeEl = q('dateRangeText');
  if (dateRangeEl) {
    dateRangeEl.textContent = `01 - ${formattedDay} ${monthName}, ${year}`;
  }
}

function renderSpendingChart() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dailySums = Array(daysInMonth).fill(0);
  
  transactions.forEach(t => {
    if (t.type === 'expense' && t.date) {
      const parts = t.date.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (y === year && m === month && d >= 1 && d <= daysInMonth) {
          dailySums[d - 1] += parseFloat(t.amount);
        }
      }
    }
  });

  const labels = Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, '0'));
  
  let highlightIndex = daysInMonth - 1;
  let maxSpent = 0;
  dailySums.forEach((sum, idx) => {
    if (sum > maxSpent) {
      maxSpent = sum;
      highlightIndex = idx;
    }
  });
  
  const backgroundColors = dailySums.map((_, idx) => idx === highlightIndex ? '#3b82f6' : '#d0e2ff');

  if (expensesChart) {
    expensesChart.destroy();
  }

  const canvas = q('expensesChart');
  if (!canvas) return;

  expensesChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        data: dailySums,
        backgroundColor: backgroundColors,
        borderRadius: 4,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 }, color: '#94a3b8' }
        },
        y: {
          display: false,
          grid: { display: false }
        }
      }
    }
  });
}

function renderMonthlyTrendChart() {
  const currentYear = new Date().getFullYear();
  const monthlyTotals = Array(12).fill(0);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  transactions.forEach(t => {
    if (t.type === 'expense' && t.date) {
      const parts = t.date.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        if (y === currentYear && m >= 0 && m < 12) {
          monthlyTotals[m] += parseFloat(t.amount);
        }
      }
    }
  });

  const canvas = q('monthlyTrendChart');
  if (!canvas) return;

  if (monthlyTrendChart) {
    monthlyTrendChart.destroy();
  }

  const isDark = document.body.classList.contains('dark-theme');
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#232536' : '#e5e6f5';

  monthlyTrendChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        data: monthlyTotals,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: '#6366f1',
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        y: {
          grid: { color: gridColor },
          ticks: { color: textColor }
        }
      }
    }
  });
}

// ==========================================
// LIVE BANK BALANCE & ONBOARDING STATE
// ==========================================
function updateBankBalance() {
  const initialBalance = parseFloat(localStorage.getItem('initialBalance') || '0');
  const linkedBank = localStorage.getItem('linkedBank');
  
  if (linkedBank) {
    let creditTotal = 0;
    let debitTotal = 0;
    
    transactions.forEach(t => {
      const amt = parseFloat(t.amount || 0);
      if (t.type === 'income') {
        creditTotal += amt;
      } else {
        debitTotal += amt;
      }
    });
    
    const currentBalance = initialBalance + creditTotal - debitTotal;
    
    if (q('sidebarBankInfo')) q('sidebarBankInfo').style.display = 'block';
    if (q('sidebarBankName')) q('sidebarBankName').textContent = linkedBank;
    if (q('sidebarBankBalance')) q('sidebarBankBalance').textContent = formatCurrency(currentBalance);
    
    if (q('settingsBankName')) q('settingsBankName').textContent = linkedBank;
    if (q('settingsBankBalance')) q('settingsBankBalance').textContent = formatCurrency(currentBalance);
  } else {
    if (q('sidebarBankInfo')) q('sidebarBankInfo').style.display = 'none';
  }
}

// ==========================================
// RENDER FULL LEDGER & BREAKDOWNS (WITH REAL-TIME FILTERS)
// ==========================================
function render() {
  updateDateRangeHeader();
  renderSpendingChart();
  renderMonthlyTrendChart();
  updateFinancialIntelligence();
  updateBankBalance();
  
  // Real-time Filters
  const searchVal = q('filterSearch') ? q('filterSearch').value.trim().toLowerCase() : '';
  const catVal = q('filterCategory') ? q('filterCategory').value : 'All';
  const typeVal = q('filterType') ? q('filterType').value : 'all';
  const dateFromVal = q('filterDateFrom') ? q('filterDateFrom').value : '';
  const dateToVal = q('filterDateTo') ? q('filterDateTo').value : '';

  const filteredTxs = transactions.filter(t => {
    // 1. Title partial text match
    if (searchVal && !t.title.toLowerCase().includes(searchVal)) return false;
    
    // 2. Category match
    if (catVal !== 'All') {
      let normCat = t.category;
      if (normCat === 'Food & Drink' || normCat === 'Food and Drinks') normCat = 'Food';
      if (normCat === 'Transportation') normCat = 'Transport';
      if (normCat !== catVal) return false;
    }
    
    // 3. Flow type match
    if (typeVal !== 'all' && t.type !== typeVal) return false;
    
    // 4. Date range match
    if (dateFromVal && t.date < dateFromVal) return false;
    if (dateToVal && t.date > dateToVal) return false;

    return true;
  });

  // Group filtered transactions by date
  const groups = {};
  filteredTxs.forEach(t => {
    if (!groups[t.date]) {
      groups[t.date] = [];
    }
    groups[t.date].push(t);
  });

  const sortedDates = Object.keys(groups).sort((a, b) => new Date(b) - new Date(a));
  const listContainer = q('groupedTransactionsContainer');
  if (listContainer) {
    if (sortedDates.length === 0) {
      listContainer.innerHTML = `<div class="empty-state">No matching transactions found. Adjust your filters or add a transaction!</div>`;
    } else {
      listContainer.innerHTML = sortedDates.map(dateStr => {
        const formattedHeader = formatGroupDate(dateStr);
        const itemsHtml = groups[dateStr].map(t => {
          const catStyle = CATEGORY_STYLES[t.category] || CATEGORY_STYLES['Other'];
          const displayTime = t.time || '12:00 pm';
          const displayNote = t.note ? ` · ${t.note}` : ` · ${t.category}`;
          const isIncome = t.type === 'income';
          const amountClass = isIncome ? 'amount-credit' : 'amount-debit';
          
          return `
            <div class="tx-item" onclick="editTx(${t.id}, event)">
              <div class="tx-item-left">
                <div class="tx-icon-circle" style="background-color: ${catStyle.bg}">
                  <span style="font-size: 18px; line-height: 1;">${catStyle.emoji || '📦'}</span>
                </div>
                <div class="tx-details">
                  <span class="tx-name">${t.title}</span>
                  <span class="tx-meta">${displayTime}${displayNote}</span>
                </div>
              </div>
              <div class="tx-amount-col">
                <div class="tx-actions">
                  <button class="danger tx-action-btn" onclick="removeTx(${t.id}, event)">Delete</button>
                </div>
                <span class="tx-amount-val ${amountClass}">${formatAmountStr(t.amount, t.type)}</span>
              </div>
            </div>
          `;
        }).join('');

        return `
          <div class="group-section">
            <div class="group-header-row">
              <h3 class="group-title">${formattedHeader}</h3>
              <span class="group-dots">•••</span>
            </div>
            ${itemsHtml}
          </div>
        `;
      }).join('');
    }
  }

  // Render right-hand category breakdown for CURRENT month
  const breakdownContainer = q('categoryBreakdownList');
  if (breakdownContainer) {
    const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];
    const categorySums = {
      'Food': 0, 'Transport': 0, 'Shopping': 0, 'Bills': 0, 'Entertainment': 0, 'Other': 0
    };

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    transactions.forEach(t => {
      if (t.type === 'expense' && t.date) {
        const parts = t.date.split('-');
        if (parts.length === 3) {
          const y = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          if (y === currentYear && m === currentMonth) {
            let cat = t.category;
            if (cat === 'Food & Drink' || cat === 'Food and Drinks') cat = 'Food';
            if (cat === 'Transportation') cat = 'Transport';
            if (categorySums.hasOwnProperty(cat)) {
              categorySums[cat] += parseFloat(t.amount);
            }
          }
        }
      }
    });

    const sumTotal = Object.values(categorySums).reduce((a, b) => a + b, 0) || 1;

    breakdownContainer.innerHTML = categories.map(cat => {
      const sum = categorySums[cat];
      const percentage = Math.round((sum / sumTotal) * 100);
      const displayAmount = sum.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

      return `
        <div class="breakdown-item">
          <div class="breakdown-meta">
            <span>${cat}</span>
            <strong>${displayAmount}</strong>
          </div>
          <div class="breakdown-bar-bg">
            <div class="breakdown-bar-fg" style="width: ${percentage}%"></div>
          </div>
        </div>
      `;
    }).join('');

    // Render Budget Tracker Progress
    const totalExpenses = Object.values(categorySums).reduce((a, b) => a + b, 0);
    const budgetTrackerVal = q('budgetTrackerVal');
    const budgetTrackerFill = q('budgetTrackerFill');
    const budgetTrackerStatusText = q('budgetTrackerStatusText');

    if (budgetTrackerVal && budgetTrackerFill && budgetTrackerStatusText) {
      const displayTotal = totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
      const displayLimit = monthlyBudgetLimit.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
      budgetTrackerVal.textContent = `₹${displayTotal} / ₹${displayLimit}`;

      const budgetPercent = Math.min(100, Math.round((totalExpenses / monthlyBudgetLimit) * 100));
      budgetTrackerFill.style.width = `${budgetPercent}%`;
      
      if (budgetPercent > 90) {
        budgetTrackerFill.style.backgroundColor = 'var(--expense)';
        budgetTrackerStatusText.textContent = `Alert: You spent ${budgetPercent}% of your budget!`;
      } else if (budgetPercent > 70) {
        budgetTrackerFill.style.backgroundColor = 'var(--warning)';
        budgetTrackerStatusText.textContent = `Careful: You spent ${budgetPercent}% of your budget.`;
      } else {
        budgetTrackerFill.style.backgroundColor = 'var(--accent)';
        budgetTrackerStatusText.textContent = `Safe: You spent ${budgetPercent}% of your budget.`;
      }
    }
  }
}

// Date helpers
function formatGroupDate(dateStr) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  
  const d = new Date(dateStr);
  
  const isToday = d.toDateString() === today.toDateString();
  const isYesterday = d.toDateString() === yesterday.toDateString();
  
  if (isToday) return 'Today';
  if (isYesterday) return 'Yesterday';
  
  return d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// Categories styles mapping
const CATEGORY_STYLES = {
  'Food': { bg: '#f43f5e', icon: 'ti ti-soup', emoji: '🍔' },
  'Food & Drink': { bg: '#f43f5e', icon: 'ti ti-soup', emoji: '🍔' },
  'Food and Drinks': { bg: '#f43f5e', icon: 'ti ti-soup', emoji: '🍔' },
  'Transport': { bg: '#8b5cf6', icon: 'ti ti-bus', emoji: '🚗' },
  'Transportation': { bg: '#8b5cf6', icon: 'ti ti-bus', emoji: '🚗' },
  'Shopping': { bg: '#3b82f6', icon: 'ti ti-shopping-cart', emoji: '🛍️' },
  'Bills': { bg: '#f97316', icon: 'ti ti-receipt-2', emoji: '💵' },
  'Entertainment': { bg: '#06b6d4', icon: 'ti ti-device-gamepad-2', emoji: '🎬' },
  'Other': { bg: '#64748b', icon: 'ti ti-category', emoji: '📦' }
};

// THEME toggling logic
const themeToggleBtn = q('themeToggleBtn');
if (themeToggleBtn) {
  themeToggleBtn.onclick = () => {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    renderSpendingChart();
    renderMonthlyTrendChart();
  };
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
}

// VIEW TIPS interactive action
q('viewTipsBtn').onclick = () => {
  const tips = [
    "Tip 1: Save 20% of your earnings immediately upon salary receipt.",
    "Tip 2: Minimize Shopping expenses in 'Stressed' moods by leaving items in your cart for 24 hours.",
    "Tip 3: Prepare home-cooked meals. Food and Drinks is generally a variable expense that can be cut by 40%.",
    "Tip 4: Keep an emergency safety fund equivalent to 6 months of expenses."
  ];
  alert(tips.join('\n\n'));
};

// ==========================================
// SECURITY & BANK ACCOUNT STATUS MANAGEMENT
// ==========================================
function checkAuthAndLinking() {
  const loggedIn = localStorage.getItem('loggedIn') === 'true';
  const linkedBank = localStorage.getItem('linkedBank');
  
  const authPortal = q('authPortal');
  if (!authPortal) return false;
  
  if (!loggedIn) {
    authPortal.style.display = 'flex';
    q('cardLogin').style.display = 'block';
    q('cardLinkBank').style.display = 'none';
    
    // Reset Stages
    if (q('loginCredentialsForm')) q('loginCredentialsForm').style.display = 'block';
    if (q('loginOtpForm')) q('loginOtpForm').style.display = 'none';
    
    return false;
  } else if (!linkedBank) {
    authPortal.style.display = 'flex';
    q('cardLogin').style.display = 'none';
    q('cardLinkBank').style.display = 'block';
    
    // Clear selection state
    document.querySelectorAll('.bank-item').forEach(el => el.classList.remove('selected'));
    q('linkBankSubmitBtn').disabled = true;
    selectedBankName = null;
    return false;
  } else {
    authPortal.style.display = 'none';
    return true;
  }
}

// ==========================================
// APPLICATION INITIALISATION
// ==========================================
async function init() {
  initTheme();
  bindViewSwitching();
  
  if (q('date')) q('date').valueAsDate = new Date();
  
  // OTP Session Variables & Helper
  let otpInterval = null;
  let otpCountdown = 30;

  function stopOtpTimer() {
    if (otpInterval) {
      clearInterval(otpInterval);
      otpInterval = null;
    }
  }

  function startOtpTimer() {
    stopOtpTimer();
    otpCountdown = 30;
    
    const timerText = q('otpTimerText');
    const resendLink = q('otpResendLink');
    
    if (timerText) {
      timerText.style.display = 'inline';
      timerText.textContent = `Resend OTP in ${otpCountdown}s`;
    }
    if (resendLink) resendLink.style.display = 'none';
    
    otpInterval = setInterval(() => {
      otpCountdown--;
      if (otpCountdown <= 0) {
        stopOtpTimer();
        if (timerText) timerText.style.display = 'none';
        if (resendLink) resendLink.style.display = 'inline';
      } else {
        if (timerText) timerText.textContent = `Resend OTP in ${otpCountdown}s`;
      }
    }, 1000);
  }

  // Stage A: Request OTP Submit
  if (q('loginRequestOtpBtn')) {
    q('loginRequestOtpBtn').onclick = () => {
      const username = q('loginUsername').value.trim();
      const password = q('loginPassword').value;
      const mobile = q('loginMobile').value.trim();
      
      if (!username) {
        showToast('Please enter your username.', 'error');
        q('loginUsername').focus();
        return;
      }
      if (!password) {
        showToast('Please enter your password.', 'error');
        q('loginPassword').focus();
        return;
      }
      if (!mobile || mobile.length < 10) {
        showToast('Please enter a valid mobile number (10+ digits).', 'error');
        q('loginMobile').focus();
        return;
      }
      
      // Validation check
      if (username === 'user' && password === 'admin') {
        q('loginCredentialsForm').style.display = 'none';
        q('loginOtpForm').style.display = 'block';
        if (q('loginOtp')) {
          q('loginOtp').value = '';
          q('loginOtp').focus();
        }
        startOtpTimer();
        showToast('OTP sent successfully! Enter 1234.', 'success');
      } else {
        showToast('Invalid username or password. Hints: user / admin', 'error');
      }
    };
  }

  // Back Button to Credentials Stage
  if (q('loginOtpBackBtn')) {
    q('loginOtpBackBtn').onclick = () => {
      stopOtpTimer();
      q('loginCredentialsForm').style.display = 'block';
      q('loginOtpForm').style.display = 'none';
    };
  }

  // Resend OTP Link
  if (q('otpResendLink')) {
    q('otpResendLink').onclick = (e) => {
      e.preventDefault();
      startOtpTimer();
      showToast('OTP code resent. Use 1234.', 'info');
    };
  }

  // Stage B: Verify OTP Submit
  if (q('loginSubmitBtn')) {
    q('loginSubmitBtn').onclick = () => {
      const otp = q('loginOtp').value.trim();
      if (otp === '1234') {
        stopOtpTimer();
        localStorage.setItem('loggedIn', 'true');
        showToast('Login successful!', 'success');
        checkAuthAndLinking();
      } else {
        showToast('Invalid OTP code. Hint: 1234', 'error');
        q('loginOtp').focus();
      }
    };
  }

  // Keypress listener for entering credentials
  ['loginUsername', 'loginPassword', 'loginMobile'].forEach(id => {
    if (q(id)) {
      q(id).onkeydown = (e) => {
        if (e.key === 'Enter') {
          q('loginRequestOtpBtn').click();
        }
      };
    }
  });

  if (q('loginOtp')) {
    q('loginOtp').onkeydown = (e) => {
      if (e.key === 'Enter') {
        q('loginSubmitBtn').click();
      }
    };
  }

  document.querySelectorAll('.bank-item').forEach(item => {
    item.onclick = () => {
      document.querySelectorAll('.bank-item').forEach(el => el.classList.remove('selected'));
      item.classList.add('selected');
      selectedBankName = item.getAttribute('data-bank');
      if (q('linkBankSubmitBtn')) q('linkBankSubmitBtn').disabled = false;
    };
  });

  if (q('linkBankSubmitBtn')) {
    q('linkBankSubmitBtn').onclick = () => {
      if (!selectedBankName) return;
      const initialBal = parseFloat(q('initialBalanceInput').value) || 0;
      
      localStorage.setItem('linkedBank', selectedBankName);
      localStorage.setItem('initialBalance', initialBal.toString());
      
      showToast(`Successfully linked to ${selectedBankName}!`, 'success');
      checkAuthAndLinking();
      render();
    };
  }

  if (q('settingsUnlinkBankBtn')) {
    q('settingsUnlinkBankBtn').onclick = (e) => {
      e.preventDefault();
      if (!confirm('Are you sure you want to unlink your bank account?')) return;
      localStorage.removeItem('linkedBank');
      localStorage.removeItem('initialBalance');
      showToast('Bank account unlinked.', 'info');
      checkAuthAndLinking();
      render();
    };
  }

  if (q('settingsLockBtn')) {
    q('settingsLockBtn').onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem('loggedIn');
      showToast('Session locked.', 'info');
      if (q('loginPassword')) q('loginPassword').value = '';
      checkAuthAndLinking();
    };
  }

  checkAuthAndLinking();

  await loadTransactions();
  loadSettings();
  initChatAssistant();
  render();

  // Register ledger real-time filters
  if (q('filterSearch')) q('filterSearch').oninput = render;
  if (q('filterCategory')) q('filterCategory').onchange = render;
  if (q('filterType')) q('filterType').onchange = render;
  if (q('filterDateFrom')) q('filterDateFrom').onchange = render;
  if (q('filterDateTo')) q('filterDateTo').onchange = render;

  // Prefill default drawer fields
  openDrawer('add');
  q('title').value = 'Coffee at starbucks';
  q('amount').value = '350';
  q('category').value = 'Food';
  q('type').value = 'expense';
  q('date').valueAsDate = new Date();
  q('mood').value = 'Normal';
  q('note').value = 'Brewed coffee';
}

window.onload = init;
