import type { CategoryCode, Frequency, Lang, RuleMode, Tag, TxType, WalletCode } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  greetingNight: string;
  tabs: {
    home: string;
    history: string;
    insights: string;
    wallets: string;
  };
  langShort: {
    bn: string;
    en: string;
  };
  langNames: {
    bn: string;
    en: string;
  };
  common: {
    save: string;
    saving: string;
    cancel: string;
    close: string;
    edit: string;
    delete: string;
    add: string;
    skip: string;
    confirm: string;
    all: string;
    auto: string;
    askFirst: string;
    total: string;
    amount: string;
    date: string;
    note: string;
    source: string;
    from: string;
    to: string;
    none: string;
    refresh: string;
    localMode: string;
    synced: string;
    syncing: string;
    offline: string;
    today: string;
    yesterday: string;
    confirmDelete: string;
    loadDemo: string;
  };
  categories: Record<CategoryCode, string>;
  wallets: Record<WalletCode, string>;
  txTypes: Record<TxType, string>;
  tags: Record<Tag, string>;
  frequencies: Record<Frequency, string>;
  ruleModes: Record<RuleMode, string>;
  weekdays: string[]; // 0=Sun..6=Sat
  months: string[];
  home: {
    pendingTitle: string;
    spentToday: string;
    safeToSpend: string;
    dailyBudget: string;
    usedPct: string;
    noBudgetHint: string;
    setBudgetCta: string;
    monthIncome: string;
    monthSpent: string;
    walletsTitle: string;
    manage: string;
    recentTitle: string;
    seeAll: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyDemoBtn: string;
  };
  quickAdd: {
    titleNew: string;
    titleEdit: string;
    category: string;
    typeTag: string;
    wallet: string;
    fromWallet: string;
    toWallet: string;
    notePlaceholder: string;
    sourcePlaceholder: string;
    dateTime: string;
    saveEntry: string;
    updateEntry: string;
    sameWalletError: string;
    zeroAmountError: string;
    savedToast: string;
    updatedToast: string;
    deletedToast: string;
  };
  history: {
    title: string;
    searchPlaceholder: string;
    expenseTotalPrefix: string;
    empty: string;
    transferArrow: string;
    autoAddedFilter: string;
  };
  insights: {
    title: string;
    overviewTab: string;
    monthEndTab: string;
    categoryBreakdown: string;
    categoriesCount: string;
    totalSpent: string;
    noExpenses: string;
    unbudgeted: string;
    overBudget: string;
    closingSummary: string;
    netSaved: string;
    dailyAvg: string;
    highestDay: string;
    noHighestDay: string;
    incomeBySource: string;
    noIncome: string;
    essentialVsOptional: string;
    vsLastMonth: string;
    noLastMonthData: string;
    spentMore: string;
    spentLess: string;
    exportCsv: string;
    csvExported: string;
  };
  walletsScreen: {
    title: string;
    openingBalance: string;
    editBalance: string;
    saveBalance: string;
    rulesTitle: string;
    newRule: string;
    editRule: string;
    noRules: string;
    noRulesDesc: string;
    ruleTitleLabel: string;
    ruleTitlePlaceholder: string;
    ruleTypeLabel: string;
    frequencyLabel: string;
    weekdayLabel: string;
    dayOfMonthLabel: string;
    modeLabel: string;
    runNowLabel: string;
    monthlyScheduleFmt: string;
    weeklyScheduleFmt: string;
    budgetsTitle: string;
    overallBudgetLabel: string;
    categoryLimitsLabel: string;
    editBudgets: string;
    settingsTitle: string;
    languageLabel: string;
    numeralLabel: string;
    numeralEn: string;
    numeralBn: string;
    nightlyReminderLabel: string;
    reminderTimeLabel: string;
    exportCsvBtn: string;
    exportJsonBtn: string;
    importJsonBtn: string;
    backupWarning: string;
    backupSuccess: string;
    importSuccess: string;
    importError: string;
    localBanner: string;
    signOut: string;
  };
  auth: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInBtn: string;
    signingIn: string;
    invalidCreds: string;
    emailNotConfirmed: string;
    emailProviderDisabled: string;
    rateLimited: string;
    networkError: string;
    notConfigured: string;
    unknownError: string;
    privateNote: string;
  };
  errors: {
    networkSync: string;
    generic: string;
  };
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  bn: {
    appName: 'ফোলিও',
    tagline: 'প্রতিদিনের সহজ টাকার হিসাব',
    greetingMorning: 'শুভ সকাল',
    greetingAfternoon: 'শুভ দুপুর',
    greetingEvening: 'শুভ সন্ধ্যা',
    greetingNight: 'শুভ রাত্রি',
    tabs: {
      home: 'হোম',
      history: 'হিস্টোরি',
      insights: 'রিপোর্ট',
      wallets: 'ওয়ালেট',
    },
    langShort: {
      bn: 'বাং',
      en: 'EN',
    },
    langNames: {
      bn: 'বাংলা',
      en: 'English',
    },
    common: {
      save: 'সেভ করুন',
      saving: 'সেভ হচ্ছে...',
      cancel: 'বাতিল',
      close: 'বন্ধ করুন',
      edit: 'এডিট',
      delete: 'মুছুন',
      add: 'যোগ',
      skip: 'বাদ দিন',
      confirm: 'নিশ্চিত করুন',
      all: 'সব',
      auto: 'অটো',
      askFirst: 'আগে জিজ্ঞাসা',
      total: 'মোট',
      amount: 'পরিমাণ',
      date: 'তারিখ',
      note: 'নোট',
      source: 'উৎস',
      from: 'থেকে',
      to: '→',
      none: 'নেই',
      refresh: 'রিফ্রেশ',
      localMode: 'লোকাল মোড',
      synced: 'সিঙ্ক হয়েছে',
      syncing: 'সিঙ্ক হচ্ছে...',
      offline: 'অফলাইন',
      today: 'আজ',
      yesterday: 'গতকাল',
      confirmDelete: 'এই লেনদেনটি কি মুছে ফেলতে চান?',
      loadDemo: 'নমুনা ডাটা যোগ করুন',
    },
    categories: {
      food: 'খাবার',
      transport: 'যাতায়াত',
      bills: 'বিল',
      shopping: 'শপিং',
      health: 'স্বাস্থ্য',
      adda: 'আড্ডা/ফান',
      savings: 'সঞ্চয়',
      others: 'অন্যান্য',
    },
    wallets: {
      cash: 'ক্যাশ',
      bkash: 'বিকাশ',
      nagad: 'নগদ',
      bank: 'ব্যাংক',
    },
    txTypes: {
      expense: 'খরচ',
      income: 'আয়',
      transfer: 'ট্রান্সফার',
    },
    tags: {
      essential: 'জরুরি',
      optional: 'ঐচ্ছিক',
    },
    frequencies: {
      weekly: 'সাপ্তাহিক',
      monthly: 'মাসিক',
    },
    ruleModes: {
      auto: 'স্বয়ংক্রিয় (অটো)',
      confirm: 'আগে জিজ্ঞাসা করবে',
    },
    weekdays: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
    months: [
      'জানুয়ারি',
      'ফেব্রুয়ারি',
      'মার্চ',
      'এপ্রিল',
      'মে',
      'জুন',
      'জুলাই',
      'আগস্ট',
      'সেপ্টেম্বর',
      'অক্টোবর',
      'নভেম্বর',
      'ডিসেম্বর',
    ],
    home: {
      pendingTitle: 'অটো-অ্যাড বাকি',
      spentToday: 'আজকের খরচ',
      safeToSpend: 'আজ আর খরচ করা যাবে',
      dailyBudget: 'দৈনিক বাজেট',
      usedPct: 'খরচ',
      noBudgetHint: 'দৈনিক নিরাপদ সীমা দেখতে মাসিক বাজেট সেট করুন',
      setBudgetCta: 'বাজেট সেট করুন',
      monthIncome: 'মাসের আয়',
      monthSpent: 'মাসের খরচ',
      walletsTitle: 'ওয়ালেটসমূহ',
      manage: 'ম্যানেজ',
      recentTitle: 'সাম্প্রতিক লেনদেন',
      seeAll: 'সব দেখুন',
      emptyTitle: 'এখনো কোনো লেনদেন নেই',
      emptyDesc: 'নিচের কমলা + বোতামে চাপ দিয়ে প্রথম খরচ বা আয় যোগ করুন।',
      emptyDemoBtn: 'নমুনা লেনদেন লোড করুন',
    },
    quickAdd: {
      titleNew: 'নতুন হিসাব যোগ করুন',
      titleEdit: 'হিসাব এডিট করুন',
      category: 'ক্যাটাগরি',
      typeTag: 'ধরন',
      wallet: 'পেমেন্ট মাধ্যম',
      fromWallet: 'কোন ওয়ালেট থেকে',
      toWallet: 'কোন ওয়ালেটে',
      notePlaceholder: 'সংক্ষিপ্ত নোট যোগ করুন (ঐচ্ছিক)...',
      sourcePlaceholder: 'উৎস লিখুন (যেমন: চাচা, আব্বু, ফ্রিল্যান্স)...',
      dateTime: 'তারিখ ও সময়',
      saveEntry: 'সেভ করুন',
      updateEntry: 'আপডেট করুন',
      sameWalletError: 'একই ওয়ালেটে ট্রান্সফার করা যাবে না',
      zeroAmountError: 'দয়া করে ০-এর বেশি পরিমাণ লিখুন',
      savedToast: 'লেনদেন সেভ হয়েছে',
      updatedToast: 'লেনদেন আপডেট হয়েছে',
      deletedToast: 'লেনদেন মুছে ফেলা হয়েছে',
    },
    history: {
      title: 'হিস্টোরি',
      searchPlaceholder: 'নোট, উৎস, ক্যাটাগরি বা ওয়ালেট খুঁজুন...',
      expenseTotalPrefix: 'খরচ:',
      empty: 'এই মাসে মিলছে এমন কোনো লেনদেন নেই',
      transferArrow: '→',
      autoAddedFilter: 'অটো',
    },
    insights: {
      title: 'রিপোর্ট',
      overviewTab: 'একনজরে',
      monthEndTab: 'মাস শেষের হিসাব',
      categoryBreakdown: 'ক্যাটাগরি অনুযায়ী খরচ',
      categoriesCount: 'টি ক্যাটাগরি',
      totalSpent: 'মোট খরচ',
      noExpenses: 'এই মাসে এখনো কোনো খরচ হয়নি',
      unbudgeted: 'সীমা নির্ধারিত নেই',
      overBudget: 'সীমা অতিক্রম',
      closingSummary: 'মাস শেষের সারসংক্ষেপ',
      netSaved: 'নিট সঞ্চয়',
      dailyAvg: 'দৈনিক গড়',
      highestDay: 'সর্বোচ্চ খরচ',
      noHighestDay: 'কোনো খরচ নেই',
      incomeBySource: 'আয়ের উৎস',
      noIncome: 'এই মাসে কোনো আয় যোগ হয়নি',
      essentialVsOptional: 'জরুরি বনাম ঐচ্ছিক',
      vsLastMonth: 'গত মাসের তুলনায়',
      noLastMonthData: 'গত মাসের ডাটা নেই',
      spentMore: 'বেশি খরচ',
      spentLess: 'কম খরচ',
      exportCsv: 'CSV',
      csvExported: 'CSV ফাইল ডাউনলোড হয়েছে',
    },
    walletsScreen: {
      title: 'ওয়ালেট',
      openingBalance: 'শুরুর ব্যালেন্স',
      editBalance: 'ব্যালেন্স ঠিক করুন',
      saveBalance: 'আপডেট',
      rulesTitle: 'নিয়মিত / অটো-অ্যাড নিয়ম',
      newRule: '+ নতুন রুল',
      editRule: 'রুল এডিট করুন',
      noRules: 'কোনো অটো-অ্যাড রুল নেই',
      noRulesDesc: 'মাসিক ভাতা বা সাপ্তাহিক হাতখরচ অটো যোগ করতে নতুন রুল তৈরি করুন।',
      ruleTitleLabel: 'রুলের নাম',
      ruleTitlePlaceholder: 'যেমন: চাচার মাসিক টাকা',
      ruleTypeLabel: 'ধরন',
      frequencyLabel: 'সময়কাল',
      weekdayLabel: 'বার নির্বাচন',
      dayOfMonthLabel: 'মাসের তারিখ (১-৩১)',
      modeLabel: 'কীভাবে যোগ হবে',
      runNowLabel: 'আজকের প্রাপ্য হলে এখনই প্রসেস করুন',
      monthlyScheduleFmt: 'মাসিক • {day} তারিখ',
      weeklyScheduleFmt: 'সাপ্তাহিক • {day}',
      budgetsTitle: 'বাজেট সীমা',
      overallBudgetLabel: 'মাসিক মোট বাজেট (৳)',
      categoryLimitsLabel: 'ক্যাটাগরি ভিত্তিক বাজেট (৳)',
      editBudgets: 'বাজেট সেট করুন',
      settingsTitle: 'সেটিংস ও ব্যাকআপ',
      languageLabel: 'ভাষা',
      numeralLabel: 'সংখ্যার ধরন',
      numeralEn: '123 (ইংরেজি)',
      numeralBn: '১২৩ (বাংলা)',
      nightlyReminderLabel: 'রাতের রিমাইন্ডার',
      reminderTimeLabel: 'রিমাইন্ডারের সময়',
      exportCsvBtn: 'CSV এক্সপোর্ট',
      exportJsonBtn: 'JSON ব্যাকআপ এক্সপোর্ট',
      importJsonBtn: 'JSON ব্যাকআপ ইমপোর্ট',
      backupWarning: 'গত ১৪ দিনে কোনো ব্যাকআপ নেওয়া হয়নি। নিরাপদ থাকতে JSON ব্যাকআপ রাখুন।',
      backupSuccess: 'JSON ব্যাকআপ ডাউনলোড হয়েছে',
      importSuccess: 'ব্যাকআপ সফলভাবে রিস্টোর হয়েছে',
      importError: 'সঠিক Folio ব্যাকআপ JSON ফাইল নয়',
      localBanner: 'লোকাল প্রিভিউ মোড — ক্লাউড সিঙ্কের জন্য .env.local-এ Supabase যুক্ত করুন',
      signOut: 'সাইন আউট',
    },
    auth: {
      title: 'ফোলিওতে স্বাগতম',
      subtitle: 'আপনার ব্যক্তিগত হিসাব অ্যাক্সেস করতে সাইন ইন করুন',
      emailLabel: 'ইমেইল',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'পাসওয়ার্ড',
      passwordPlaceholder: '••••••••',
      signInBtn: 'সাইন ইন করুন',
      signingIn: 'সাইন ইন হচ্ছে...',
      invalidCreds: 'ইমেইল বা পাসওয়ার্ড সঠিক নয় (অথবা এই ইউজারটি এখনো তৈরি করা হয়নি)',
      emailNotConfirmed: 'আপনার ইমেইলটি এখনো কনফার্ম করা হয়নি — Supabase Dashboard → Authentication → Users থেকে ইউজার কনফার্ম করুন',
      emailProviderDisabled: 'Supabase-এ Email লগইন বন্ধ রয়েছে — Authentication → Providers → Email চালু করুন',
      rateLimited: 'অনেকবার চেষ্টা করা হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন',
      networkError: 'Supabase সার্ভারে সংযোগ করা যায়নি — ইন্টারনেট, Project URL বা প্রজেক্টটি Paused কিনা দেখুন',
      notConfigured: 'Supabase কনফিগার করা নেই (.env.local বা Netlify env vars দেখুন)',
      unknownError: 'সাইন ইন করা যায়নি',
      privateNote: 'ব্যক্তিগত একাউন্ট — Supabase ড্যাশবোর্ড থেকে ইউজার তৈরি করুন',
    },
    errors: {
      networkSync: 'সিঙ্ক করতে সমস্যা হয়েছে, লোকালি সেভ রাখা হয়েছে',
      generic: 'একটি সমস্যা হয়েছে, আবার চেষ্টা করুন',
    },
  },
  en: {
    appName: 'Folio',
    tagline: 'Calm personal money tracking',
    greetingMorning: 'Good Morning',
    greetingAfternoon: 'Good Afternoon',
    greetingEvening: 'Good Evening',
    greetingNight: 'Good Night',
    tabs: {
      home: 'Home',
      history: 'History',
      insights: 'Insights',
      wallets: 'Wallets',
    },
    langShort: {
      bn: 'বাং',
      en: 'EN',
    },
    langNames: {
      bn: 'বাংলা',
      en: 'English',
    },
    common: {
      save: 'Save',
      saving: 'Saving...',
      cancel: 'Cancel',
      close: 'Close',
      edit: 'Edit',
      delete: 'Delete',
      add: 'Add',
      skip: 'Skip',
      confirm: 'Confirm',
      all: 'All',
      auto: 'AUTO',
      askFirst: 'Ask First',
      total: 'Total',
      amount: 'Amount',
      date: 'Date',
      note: 'Note',
      source: 'Source',
      from: 'From',
      to: '→',
      none: 'None',
      refresh: 'Refresh',
      localMode: 'Local Mode',
      synced: 'Synced',
      syncing: 'Syncing...',
      offline: 'Offline',
      today: 'Today',
      yesterday: 'Yesterday',
      confirmDelete: 'Delete this transaction?',
      loadDemo: 'Load Sample Data',
    },
    categories: {
      food: 'Food',
      transport: 'Transport',
      bills: 'Bills',
      shopping: 'Shopping',
      health: 'Health',
      adda: 'Hangout/Fun',
      savings: 'Savings',
      others: 'Others',
    },
    wallets: {
      cash: 'Cash',
      bkash: 'bKash',
      nagad: 'Nagad',
      bank: 'Bank',
    },
    txTypes: {
      expense: 'Expense',
      income: 'Income',
      transfer: 'Transfer',
    },
    tags: {
      essential: 'Essential',
      optional: 'Optional',
    },
    frequencies: {
      weekly: 'Weekly',
      monthly: 'Monthly',
    },
    ruleModes: {
      auto: 'Silent Auto-Add',
      confirm: 'Ask Before Adding',
    },
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    home: {
      pendingTitle: 'Pending Auto-Add',
      spentToday: 'Spent Today',
      safeToSpend: 'Safe to Spend Today',
      dailyBudget: 'Daily Budget',
      usedPct: 'used',
      noBudgetHint: 'Set a monthly budget to track daily safe-to-spend',
      setBudgetCta: 'Set Budget',
      monthIncome: 'Month Income',
      monthSpent: 'Month Spent',
      walletsTitle: 'Wallets',
      manage: 'Manage',
      recentTitle: 'Recent Activity',
      seeAll: 'See All',
      emptyTitle: 'No transactions yet',
      emptyDesc: 'Tap the glowing + button below to record your first entry.',
      emptyDemoBtn: 'Load Sample Entries',
    },
    quickAdd: {
      titleNew: 'Quick Add',
      titleEdit: 'Edit Entry',
      category: 'Category',
      typeTag: 'Priority',
      wallet: 'Wallet',
      fromWallet: 'From Wallet',
      toWallet: 'To Wallet',
      notePlaceholder: 'Add a short note (optional)...',
      sourcePlaceholder: 'Source (e.g. Chacha, Abbu, Freelance)...',
      dateTime: 'Date & Time',
      saveEntry: 'Save Entry',
      updateEntry: 'Update Entry',
      sameWalletError: 'From and To wallets must be different',
      zeroAmountError: 'Please enter an amount greater than 0',
      savedToast: 'Entry saved',
      updatedToast: 'Entry updated',
      deletedToast: 'Entry deleted',
    },
    history: {
      title: 'History',
      searchPlaceholder: 'Search notes, sources, categories or wallets...',
      expenseTotalPrefix: 'Spent:',
      empty: 'No matching entries for this month',
      transferArrow: '→',
      autoAddedFilter: 'Auto-Added',
    },
    insights: {
      title: 'Insights',
      overviewTab: 'Overview',
      monthEndTab: 'Month-End Report',
      categoryBreakdown: 'Spending by Category',
      categoriesCount: 'categories',
      totalSpent: 'Total Spent',
      noExpenses: 'No expenses recorded this month',
      unbudgeted: 'No limit set',
      overBudget: 'Over limit',
      closingSummary: 'Closing Summary',
      netSaved: 'Net Saved',
      dailyAvg: 'Daily Avg',
      highestDay: 'Highest Day',
      noHighestDay: 'No spending',
      incomeBySource: 'Income by Source',
      noIncome: 'No income recorded this month',
      essentialVsOptional: 'Essential vs Optional',
      vsLastMonth: 'vs Last Month',
      noLastMonthData: 'No previous month data',
      spentMore: 'more spent',
      spentLess: 'less spent',
      exportCsv: 'CSV',
      csvExported: 'CSV exported',
    },
    walletsScreen: {
      title: 'Wallets',
      openingBalance: 'Opening Balance',
      editBalance: 'Edit Opening',
      saveBalance: 'Save',
      rulesTitle: 'Recurring / Auto-Add Rules',
      newRule: '+ New Rule',
      editRule: 'Edit Rule',
      noRules: 'No recurring rules yet',
      noRulesDesc: 'Create a rule for monthly allowances or fixed bills.',
      ruleTitleLabel: 'Rule Title',
      ruleTitlePlaceholder: 'e.g. Chacha Monthly Allowance',
      ruleTypeLabel: 'Entry Type',
      frequencyLabel: 'Schedule',
      weekdayLabel: 'Day of Week',
      dayOfMonthLabel: 'Day of Month (1–31)',
      modeLabel: 'Trigger Mode',
      runNowLabel: 'Process immediately if due today',
      monthlyScheduleFmt: 'Monthly • Day {day}',
      weeklyScheduleFmt: 'Weekly • {day}',
      budgetsTitle: 'Monthly Budgets',
      overallBudgetLabel: 'Overall Monthly Budget (৳)',
      categoryLimitsLabel: 'Category Monthly Limits (৳)',
      editBudgets: 'Configure Budgets',
      settingsTitle: 'Settings & Backup',
      languageLabel: 'Language',
      numeralLabel: 'Numeral Format',
      numeralEn: '123 (Western)',
      numeralBn: '১২৩ (Bangla)',
      nightlyReminderLabel: 'Nightly Reminder',
      reminderTimeLabel: 'Reminder Time',
      exportCsvBtn: 'Export CSV',
      exportJsonBtn: 'Export JSON Backup',
      importJsonBtn: 'Import JSON Backup',
      backupWarning: 'No backup exported in the last 14 days. Download a JSON backup to stay safe.',
      backupSuccess: 'JSON backup downloaded',
      importSuccess: 'Backup restored successfully',
      importError: 'Invalid Folio backup JSON file',
      localBanner: 'Local Preview Mode — connect Supabase in .env.local for cloud sync',
      signOut: 'Sign Out',
    },
    auth: {
      title: 'Welcome to Folio',
      subtitle: 'Sign in to access your private cloud ledger',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: '••••••••',
      signInBtn: 'Sign In',
      signingIn: 'Signing in...',
      invalidCreds: 'Invalid email or password (or user does not exist yet)',
      emailNotConfirmed: 'Email not confirmed — confirm this user in Supabase Dashboard → Authentication → Users',
      emailProviderDisabled: 'Email sign-in is disabled in Supabase — enable it under Authentication → Providers → Email',
      rateLimited: 'Too many attempts — please wait a moment and try again',
      networkError: 'Unable to reach Supabase — check your internet connection, Project URL, or whether the project is paused',
      notConfigured: 'Supabase is not configured (check .env.local or Netlify env vars)',
      unknownError: 'Sign-in failed',
      privateNote: 'Private instance — create your user in Supabase Authentication',
    },
    errors: {
      networkSync: 'Sync failed; changes saved locally',
      generic: 'Something went wrong, please try again',
    },
  },
};
