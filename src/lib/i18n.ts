import type { AppLanguage } from '@/src/types/models';

export interface Translations {
  common: {
    appName: string;
    cancel: string;
    save: string;
    saveChanges: string;
    delete: string;
    edit: string;
    add: string;
    all: string;
    close: string;
    today: string;
    optional: string;
    loadingWorkspace: string;
    dbInitWarning: string;
    dismissReminder: string;
    offlineBanner: string;
    localWorkspaceBadge: string;
    newItem: string;
    quickAdd: string;
    allModules: string;
    more: string;
    appearance: string;
    dark: string;
    light: string;
    system: string;
    systemDark: string;
    systemLight: string;
    expandSidebar: string;
    collapseSidebar: string;
    switchThemeToLight: string;
    switchThemeToDark: string;
    allCategories: string;
    none: string;
    confirmDelete: string;
    keep: string;
    pin: string;
    unpin: string;
    pinned: string;
    addCustomCategoryOption: string;
    customCategoryPlaceholder: string;
    addCategoryBtn: string;
    deleteCategory: string;
    savedCustomCategories: string;
    tryDemo: string;
    clearDemo: string;
    tryDemoTitle: string;
    clearDemoTitle: string;
  };
  nav: {
    dashboard: { label: string; mobileLabel: string };
    calendar: { label: string; mobileLabel: string };
    tasks: { label: string; mobileLabel: string };
    study: { label: string; mobileLabel: string };
    finance: { label: string; mobileLabel: string };
    habits: { label: string; mobileLabel: string };
    journal: { label: string; mobileLabel: string };
    goals: { label: string; mobileLabel: string };
    analytics: { label: string; mobileLabel: string };
    settings: { label: string; mobileLabel: string };
  };
  categories: {
    School: string;
    'Part-time Work': string;
    Study: string;
    Personal: string;
    'Important Deadline': string;
    Errands: string;
    Health: string;
    Productivity: string;
    Mindfulness: string;
    Career: string;
    Education: string;
    Finance: string;
    Food: string;
    Transportation: string;
    Rent: string;
    Shopping: string;
    Entertainment: string;
    Salary: string;
    'Part-time': string;
    Other: string;
  };
  priorities: {
    low: string;
    medium: string;
    high: string;
    urgent: string;
  };
  taskStatuses: {
    today: string;
    inbox: string;
    upcoming: string;
    completed: string;
  };
  recurrence: {
    none: string;
    daily: string;
    weekly: string;
    monthly: string;
  };
  frequencies: {
    daily: string;
    weekdays: string;
    weekly: string;
  };
  moods: {
    great: string;
    good: string;
    neutral: string;
    tired: string;
    stressed: string;
  };
  goalStatuses: {
    active: string;
    completed: string;
    paused: string;
  };
  projectStatuses: {
    planning: string;
    active: string;
    on_hold: string;
    completed: string;
  };
  studyModes: {
    timer: string;
    pomodoro: string;
    manual: string;
  };
  reminders: {
    startsAt: string;
    taskDuePrefix: string;
    dueAt: string;
    prioritySuffix: string;
    snooze10m: string;
    markDone: string;
    managerTitle: string;
    managerDesc: string;
    newReminder: string;
    editReminder: string;
    reminderTitle: string;
    titlePlaceholder: string;
    customMessage: string;
    messagePlaceholder: string;
    date: string;
    time: string;
    repeat: string;
    soundChime: string;
    saveReminder: string;
    updateReminder: string;
    deviceNotifTitle: string;
    deviceNotifGranted: string;
    deviceNotifBlocked: string;
    deviceNotifPrompt: string;
    enableAlerts: string;
    testAlert: string;
    tabActive: string;
    tabCompleted: string;
    tabAll: string;
    emptyActive: string;
    emptyCompleted: string;
    addToPhoneCal: string;
    offlineTip: string;
    pausedTag: string;
    snoozedTag: string;
    soundOn: string;
    soundOff: string;
    testTitle: string;
    testMessage: string;
  };
  pwa: {
    installedStandalone: string;
    installApp: string;
    addToHomeScreen: string;
    installGuide: string;
    dialogTitle: string;
    dialogDesc: string;
    iosStep1Prefix: string;
    iosStep1Safari: string;
    iosStep1Mid: string;
    iosStep1Share: string;
    iosStep1End: string;
    iosStep2Prefix: string;
    iosStep2Add: string;
    iosStep3Prefix: string;
    iosStep3Add: string;
    iosStep3End: string;
    desktopLabel: string;
    desktopText1: string;
    desktopText2: string;
    iosLabel: string;
    iosNote: string;
    gotIt: string;
  };
  quickAdd: {
    title: string;
    description: string;
    tabTask: string;
    tabEvent: string;
    tabReminder: string;
    tabTransaction: string;
    taskTitle: string;
    taskTitlePlaceholder: string;
    list: string;
    priority: string;
    category: string;
    dueDate: string;
    notesOptional: string;
    notesPlaceholder: string;
    saveTask: string;
    eventTitle: string;
    eventTitlePlaceholder: string;
    recurrence: string;
    startDate: string;
    endDate: string;
    allDayEvent: string;
    startTime: string;
    endTime: string;
    saveEvent: string;
    type: string;
    expense: string;
    income: string;
    amount: string;
    date: string;
    txDesc: string;
    txDescPlaceholder: string;
    saveTransaction: string;
  };
  dashboard: {
    addEvent: string;
    addTask: string;
    addReminder: string;
    logExpense: string;
    taskCompletion: string;
    ofDone: string;
    studyHoursMonth: string;
    sessionsCount: string;
    studyGoalSuffix: string;
    studySubtitle: string;
    habitsToday: string;
    activeCount: string;
    monthlyCashflow: string;
    inLabel: string;
    outLabel: string;
    todaysSchedule: string;
    openCalendar: string;
    noEventsToday: string;
    scheduleEvent: string;
    repeatsPrefix: string;
    allDay: string;
    todaysTasks: string;
    manageTasks: string;
    noTasksToday: string;
    prioritySuffix: string;
    upcomingEvents7d: string;
    viewAll: string;
    noUpcomingEvents: string;
    upcomingDeadlines: string;
    tasksAndExams: string;
    noDeadlines: string;
    deadlineKind: string;
    taskKindPrefix: string;
    monthlyFinance: string;
    openLedger: string;
    incomeLabel: string;
    expensesLabel: string;
    noTxThisMonth: string;
    logBtn: string;
    holidaysTodayLabel: string;
    todaysRemindersLabel: string;
    manageReminders: string;
  };
  calendar: {
    month: string;
    week: string;
    day: string;
    viewAndFilters: string;
    showTasks: string;
    reminders: string;
    taskBtn: string;
    eventBtn: string;
    notifUnavailable: string;
    notifEnabled: string;
    notifDenied: string;
    eventsCount: string;
    tasksCount: string;
    holidaysCount: string;
    remindersCount: string;
    addTask: string;
    addEvent: string;
    holidaysHeading: string;
    publicHoliday: string;
    observance: string;
    holidayCalendarsLabel: string;
    countryShortEn: string;
    countryShortJa: string;
    countryShortMy: string;
    countryEn: string;
    countryJa: string;
    countryMy: string;
    eventsHeading: string;
    noEventsDay: string;
    tasksHeading: string;
    noTasksDay: string;
    remindersHeading: string;
    noRemindersDay: string;
    exportPhoneIcs: string;
    manageReminders: string;
    allDay: string;
    openDay: string;
    dailyAgenda: string;
    scheduledEvents: string;
    noEventsDate: string;
    noTasksDate: string;
    moreSuffix: string;
  };
  eventDialog: {
    editTitle: string;
    newTitle: string;
    description: string;
    eventTitle: string;
    titlePlaceholder: string;
    category: string;
    recurrence: string;
    startDate: string;
    endDate: string;
    allDayEvent: string;
    noReminder: string;
    min5: string;
    min15: string;
    min30: string;
    hour1: string;
    day1: string;
    startTime: string;
    endTime: string;
    notesOptional: string;
    notesPlaceholder: string;
    reminderMessageLabel: string;
    reminderMessagePlaceholder: string;
    addToPhoneCalendar: string;
    createEvent: string;
  };
  taskDialog: {
    editTitle: string;
    newTitle: string;
    description: string;
    taskTitle: string;
    titlePlaceholder: string;
    queue: string;
    priority: string;
    category: string;
    linkedEvent: string;
    noLinkedEvent: string;
    dueDateLabel: string;
    dueTimeOptional: string;
    descOptional: string;
    descPlaceholder: string;
    subtasks: string;
    addSubtaskPlaceholder: string;
    createTask: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    viewCalendar: string;
    newTask: string;
    tabToday: string;
    tabInbox: string;
    tabUpcoming: string;
    tabCompleted: string;
    tabAll: string;
    searchPlaceholder: string;
    allPriorities: string;
    sortPriority: string;
    sortDueDate: string;
    sortNewest: string;
    emptyView: string;
    addTask: string;
    prioritySuffix: string;
    duePrefix: string;
    overdueTag: string;
    subtasksSuffix: string;
    linkedEventPrefix: string;
    deleteTitle: string;
    deleteDescPrefix: string;
  };
  study: {
    title: string;
    subtitle: string;
    addSubject: string;
    logManually: string;
    stopwatch: string;
    pomodoro: string;
    noSubjectsOption: string;
    durationLabel: string;
    startTimer: string;
    resumeTimer: string;
    pause: string;
    endStudy: string;
    pomodoroCompleteBtn: string;
    thisWeek: string;
    thisMonth: string;
    allTime: string;
    subjectsTitle: string;
    newSubjectLink: string;
    emptySubjectsHint: string;
    studyHistory: string;
    allSubjects: string;
    emptySessions: string;
    deletedSubject: string;
    minSuffix: string;
    focusMode: string;
    endDialogTitle: string;
    endDialogDescPrefix: string;
    endDialogDescSuffix: string;
    subject: string;
    createSubjectFirst: string;
    minutesToSave: string;
    sessionNotesOptional: string;
    sessionNotesPlaceholder: string;
    deleteDiscard: string;
    keepStudying: string;
    saveSession: string;
    needSubjectError: string;
    savedPrefix: string;
    savedSuffix: string;
    discardedMsg: string;
    editSubjectTitle: string;
    newSubjectTitle: string;
    subjectName: string;
    subjectPlaceholder: string;
    targetHours: string;
    color: string;
    createSubject: string;
    manualTitle: string;
    pleaseCreateSubject: string;
    date: string;
    durationMinutes: string;
    notesOptional: string;
    deleteSubjectTitle: string;
    deleteSubjectDescPrefix: string;
    deleteSubjectDescSuffix: string;
    deleteSubjectConfirm: string;
  };
  finance: {
    title: string;
    subtitlePrefix: string;
    setBudget: string;
    addTransaction: string;
    incomeLabel: string;
    expensesLabel: string;
    netCashflow: string;
    trendTitle: string;
    spendingByCategory: string;
    noExpensesForMonth: string;
    spentLabel: string;
    transactionsTitle: string;
    tabAll: string;
    tabExpense: string;
    tabIncome: string;
    searchPlaceholder: string;
    noTxFound: string;
    addFirstTx: string;
    monthlyBudgetsTitle: string;
    addBudgetLink: string;
    noBudgetsYet: string;
    setCategoryBudget: string;
    ofWord: string;
    overBudget: string;
    nearLimit: string;
    onTrack: string;
    spentNoBudget: string;
    editLimit: string;
    setLimit: string;
    editTxTitle: string;
    addTxTitle: string;
    txDialogDesc: string;
    type: string;
    amount: string;
    category: string;
    date: string;
    description: string;
    descPlaceholder: string;
    budgetDialogTitle: string;
    budgetDialogDesc: string;
    expenseCategory: string;
    monthlyLimit: string;
    saveBudget: string;
    deleteTxTitle: string;
    deleteBudgetTitle: string;
    deleteBudgetConfirm: string;
    recurringTitle: string;
    recurringSubtitle: string;
    addRecurring: string;
    noRecurringYet: string;
    addFirstRecurring: string;
    editRecurringTitle: string;
    addRecurringTitle: string;
    recurringDialogDesc: string;
    recurringDescPlaceholder: string;
    frequencyLabel: string;
    freqDaily: string;
    freqWeekly: string;
    freqMonthly: string;
    freqYearly: string;
    startDateLabel: string;
    nextDuePrefix: string;
    activeStatus: string;
    pausedStatus: string;
    pauseRule: string;
    resumeRule: string;
    autoLoggedLabel: string;
    enableRecurringLabel: string;
    deleteRecurringTitle: string;
    deleteRecurringDesc: string;
    totalSavedLabel: string;
    savedInMonthPrefix: string;
    savingsGoalsTitle: string;
    savingHistoryTitle: string;
    newGoalBtn: string;
    addSavingBtn: string;
    noSavingsGoalsYet: string;
    createFirstGoal: string;
    noSavingHistoryYet: string;
    addFirstSaving: string;
    allGoalsOption: string;
    targetPrefix: string;
    noTargetLabel: string;
    depositBtn: string;
    withdrawBtn: string;
    depositType: string;
    withdrawType: string;
    goalNameLabel: string;
    goalNamePlaceholder: string;
    targetAmountOptional: string;
    initialAmountOptional: string;
    colorLabel: string;
    notesOptional: string;
    newGoalTitle: string;
    editGoalTitle: string;
    deleteGoalTitle: string;
    deleteGoalConfirmDesc: string;
    newSavingTitle: string;
    editSavingTitle: string;
    selectGoalLabel: string;
    amountLabel: string;
    dateLabel: string;
    noteOptional: string;
    notePlaceholder: string;
    insufficientBalance: string;
    cannotReduceDepositBalance: string;
    deleteEntryTitle: string;
    deleteEntryConfirm: string;
  };
  habits: {
    title: string;
    subtitle: string;
    newHabit: string;
    today: string;
    consistency7d: string;
    consistency30d: string;
    checkInTitle: string;
    emptyState: string;
    createFirstHabit: string;
    colHabit: string;
    colStreak: string;
    colActions: string;
    dayUnit: string;
    bestPrefix: string;
    editHabit: string;
    habitName: string;
    habitPlaceholder: string;
    category: string;
    frequency: string;
    color: string;
    createHabit: string;
    deleteTitle: string;
  };
  journal: {
    title: string;
    subtitle: string;
    newEntry: string;
    updateEntry: string;
    saveEntry: string;
    savedEntries: string;
    clearDate: string;
    searchPlaceholder: string;
    emptyAll: string;
    emptyFiltered: string;
    charsSuffix: string;
    titlePlaceholder: string;
    moodPrefix: string;
    wordsSuffix: string;
    savedLocally: string;
    unsaved: string;
    bodyPlaceholder: string;
    hidePrompts: string;
    showPrompts: string;
    learnedLabel: string;
    learnedPlaceholder: string;
    improveLabel: string;
    improvePlaceholder: string;
    deleteEntry: string;
    shortcutTip: string;
    clearNew: string;
    saveChanges: string;
    deleteDialogTitle: string;
    deleteDialogDesc: string;
    unsavedTitle: string;
    unsavedDesc: string;
    keepEditing: string;
    discardChanges: string;
    saveContinue: string;
  };
  goals: {
    title: string;
    subtitle: string;
    newGoal: string;
    newProject: string;
    longTermGoals: string;
    emptyGoals: string;
    addGoal: string;
    targetPrefix: string;
    projectsSuffix: string;
    personalProjects: string;
    emptyProjects: string;
    createProject: string;
    goalPrefix: string;
    duePrefix: string;
    milestonesSuffix: string;
    editGoalTitle: string;
    newGoalTitle: string;
    goalTitle: string;
    goalPlaceholder: string;
    category: string;
    status: string;
    targetDate: string;
    progressLabel: string;
    descOptional: string;
    createGoal: string;
    editProjectTitle: string;
    newProjectTitle: string;
    projectTitle: string;
    projectPlaceholder: string;
    linkToGoal: string;
    noLinkedGoal: string;
    autoCalculated: string;
    milestonesLabel: string;
    addMilestonePlaceholder: string;
    deleteGoalTitle: string;
    deleteProjectTitle: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    weekly7d: string;
    monthly30d: string;
    studyHours: string;
    taskCompletion: string;
    habitRate: string;
    goalsProjectsAvg: string;
    dailyStudyHabits: string;
    studyHoursSeries: string;
    habitsCheckedSeries: string;
    studyBySubject: string;
    emptyStudy: string;
    hoursSeries: string;
    incomeVsExpenses: string;
    incomeSeries: string;
    expensesSeries: string;
    spendingShare: string;
    emptyExpenses: string;
    goalProgress: string;
    emptyGoals: string;
  };
  settings: {
    savedStatus: string;
    clearedStatus: string;
    exportEncryptedStatus: string;
    exportPlainStatus: string;
    restoreReplacedStatus: string;
    restoreMergedStatus: string;
    languageCardTitle: string;
    appLanguageLabel: string;
    appLanguageHint: string;
    appearanceCardTitle: string;
    themeModeLabel: string;
    regionalCardTitle: string;
    quickPresetsLabel: string;
    presetEnLabel: string;
    presetEnSub: string;
    presetMyLabel: string;
    presetMySub: string;
    presetJaLabel: string;
    presetJaSub: string;
    dateFormatLabel: string;
    dateFormatEn: string;
    dateFormatMy: string;
    dateFormatJa: string;
    firstDayLabel: string;
    monday: string;
    sunday: string;
    currencyLabel: string;
    currencyUsd: string;
    currencyMmk: string;
    currencyJpy: string;
    timezoneLabel: string;
    tzEn: string;
    tzMy: string;
    tzJa: string;
    previewCalendarDate: string;
    previewFinanceFormat: string;
    holidayCalendarsLabel: string;
    holidayCalendarsHint: string;
    holidayCountryEn: string;
    holidayCountryJa: string;
    holidayCountryMy: string;
    customCategoriesTitle: string;
    customCategoriesDesc: string;
    customCategoryAddPlaceholder: string;
    noCustomCategories: string;
    scopeEvent: string;
    scopeTask: string;
    scopeExpense: string;
    scopeIncome: string;
    scopeHabit: string;
    scopeGoal: string;
    mobileNavTitle: string;
    mobileNavDesc: string;
    mobileNavCustomizeBtn: string;
    mobileNavDoneBtn: string;
    mobileNavResetBtn: string;
    mobileNavSelectedPrefix: string;
    mobileNavSelectExactHint: string;
    storageCardTitle: string;
    storageDesc: string;
    statEvents: string;
    statTasks: string;
    statStudyLogs: string;
    statHabits: string;
    statTransactions: string;
    statRecurring: string;
    statSavings: string;
    statJournal: string;
    statGoals: string;
    statProjects: string;
    statReminders: string;
    backupTitle: string;
    backupDesc: string;
    importRestore: string;
    exportBackup: string;
    clearAllTitle: string;
    clearAllDesc: string;
    clearDataBtn: string;
    exportDialogTitle: string;
    exportDialogDesc: string;
    encryptionBoxTitle: string;
    encryptionBoxDesc: string;
    exportPassLabel: string;
    exportPassPlaceholder: string;
    exportPassConfirmLabel: string;
    exportPassConfirmPlaceholder: string;
    exportPassWarning: string;
    preparing: string;
    exportEncryptedBtn: string;
    exportPlainBtn: string;
    passMinError: string;
    passMismatchError: string;
    unlockTitle: string;
    restoreTitle: string;
    selectedFilePrefix: string;
    unlockDesc: string;
    backupPassLabel: string;
    backupPassPlaceholder: string;
    decrypting: string;
    unlockPreviewBtn: string;
    backupContentsPrefix: string;
    restoreModeLabel: string;
    restoreReplaceTitle: string;
    restoreReplaceDesc: string;
    restoreMergeTitle: string;
    restoreMergeDesc: string;
    restoring: string;
    restoreBtn: string;
    clearDialogTitle: string;
    clearDialogDesc: string;
    deleteEverythingBtn: string;
  };
}

const en: Translations = {
  common: {
    appName: 'BiOn',
    cancel: 'Cancel',
    save: 'Save',
    saveChanges: 'Save Changes',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    all: 'All',
    close: 'Close',
    today: 'Today',
    optional: 'optional',
    loadingWorkspace: 'Opening local workspace...',
    dbInitWarning: 'IndexedDB initialization warning:',
    dismissReminder: 'Dismiss reminder',
    offlineBanner: 'Offline Mode — Local data active',
    localWorkspaceBadge: 'Local Workspace · Offline Ready',
    newItem: 'New Item',
    quickAdd: 'Quick Add',
    allModules: 'All Modules',
    more: 'More',
    appearance: 'Appearance',
    dark: 'Dark',
    light: 'Light',
    system: 'System',
    systemDark: 'System (Dark)',
    systemLight: 'System (Light)',
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',
    switchThemeToLight: 'Switch to light theme',
    switchThemeToDark: 'Switch to dark theme',
    allCategories: 'All Categories',
    none: 'None',
    confirmDelete: 'Confirm Delete',
    keep: 'Keep',
    pin: 'Pin to top',
    unpin: 'Unpin',
    pinned: 'Pinned',
    addCustomCategoryOption: '+ Add custom category...',
    customCategoryPlaceholder: 'e.g. Tax, Medical, Club...',
    addCategoryBtn: 'Add',
    deleteCategory: 'Delete custom category',
    savedCustomCategories: 'Saved custom',
    tryDemo: 'Try Demo',
    clearDemo: 'Clear Demo',
    tryDemoTitle: 'Load sample data to preview all features',
    clearDemoTitle: 'Remove sample demo data',
  },
  nav: {
    dashboard: { label: 'Dashboard', mobileLabel: 'Home' },
    calendar: { label: 'Calendar', mobileLabel: 'Calendar' },
    tasks: { label: 'Tasks', mobileLabel: 'Tasks' },
    study: { label: 'Study', mobileLabel: 'Study' },
    finance: { label: 'Finance', mobileLabel: 'Finance' },
    habits: { label: 'Habits', mobileLabel: 'Habits' },
    journal: { label: 'Journal', mobileLabel: 'Journal' },
    goals: { label: 'Goals & Projects', mobileLabel: 'Goals' },
    analytics: { label: 'Analytics', mobileLabel: 'Progress' },
    settings: { label: 'Settings', mobileLabel: 'Settings' },
  },
  categories: {
    School: 'School',
    'Part-time Work': 'Part-time Work',
    Study: 'Study',
    Personal: 'Personal',
    'Important Deadline': 'Important Deadline',
    Errands: 'Errands',
    Health: 'Health',
    Productivity: 'Productivity',
    Mindfulness: 'Mindfulness',
    Career: 'Career',
    Education: 'Education',
    Finance: 'Finance',
    Food: 'Food',
    Transportation: 'Transportation',
    Rent: 'Rent',
    Shopping: 'Shopping',
    Entertainment: 'Entertainment',
    Salary: 'Salary',
    'Part-time': 'Part-time',
    Other: 'Other',
  },
  priorities: {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
  },
  taskStatuses: {
    today: 'Today',
    inbox: 'Inbox',
    upcoming: 'Upcoming',
    completed: 'Completed',
  },
  recurrence: {
    none: 'Does not repeat',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
  },
  frequencies: {
    daily: 'Daily',
    weekdays: 'Weekdays',
    weekly: 'Weekly',
  },
  moods: {
    great: 'Great',
    good: 'Good',
    neutral: 'Neutral',
    tired: 'Tired',
    stressed: 'Stressed',
  },
  goalStatuses: {
    active: 'Active',
    completed: 'Completed',
    paused: 'Paused',
  },
  projectStatuses: {
    planning: 'Planning',
    active: 'Active',
    on_hold: 'On Hold',
    completed: 'Completed',
  },
  studyModes: {
    timer: 'Timer',
    pomodoro: 'Pomodoro',
    manual: 'Manual',
  },
  reminders: {
    startsAt: 'Starts at',
    taskDuePrefix: 'Task due:',
    dueAt: 'Due at',
    prioritySuffix: 'priority',
    snooze10m: 'Snooze 10m',
    markDone: 'Done',
    managerTitle: 'Offline Custom Reminders',
    managerDesc:
      'Write your own alert message for a specific date & time, or export directly to your phone Calendar (.ics).',
    newReminder: 'New Reminder',
    editReminder: 'Edit Reminder',
    reminderTitle: 'Reminder Title',
    titlePlaceholder: 'e.g., Take Medicine / Call Family',
    customMessage: 'Custom Notification Message',
    messagePlaceholder: 'Write the exact message you want to pop up on your screen...',
    date: 'Date',
    time: 'Time',
    repeat: 'Repeat',
    soundChime: 'Play chime sound when alert triggers',
    saveReminder: 'Save Reminder',
    updateReminder: 'Update Reminder',
    deviceNotifTitle: 'Device & Browser Alerts',
    deviceNotifGranted: 'Enabled — alerts pop up while BiOn is open or installed offline',
    deviceNotifBlocked: 'Blocked in browser — in-app banners & sound still work',
    deviceNotifPrompt: 'Enable device alerts to pop up notifications outside the tab',
    enableAlerts: 'Enable Alerts',
    testAlert: 'Test Alert & Sound',
    tabActive: 'Active',
    tabCompleted: 'Completed',
    tabAll: 'All',
    emptyActive: 'No active custom reminders yet. Create one with your own message above!',
    emptyCompleted: 'No completed reminders yet.',
    addToPhoneCal: 'Add to Phone (.ics)',
    offlineTip:
      'Tip: For alerts even when this browser or app is completely closed on iPhone or Laptop, tap "Add to Phone (.ics)" to save it natively into Apple/Google Calendar offline.',
    pausedTag: 'Paused',
    snoozedTag: 'Snoozed',
    soundOn: 'Sound On',
    soundOff: 'Silent',
    testTitle: 'BiOn Offline Reminder',
    testMessage: 'Your custom reminder alert and chime sound are working offline!',
  },
  pwa: {
    installedStandalone: 'Installed (Standalone)',
    installApp: 'Install App',
    addToHomeScreen: 'Add to Home Screen',
    installGuide: 'Install Guide',
    dialogTitle: 'Install BiOn on Home Screen',
    dialogDesc: 'Add BiOn as a standalone offline app on your iPhone, iPad, or desktop.',
    iosStep1Prefix: 'Open this page in',
    iosStep1Safari: 'Safari',
    iosStep1Mid: 'on your iPhone or iPad, then tap the',
    iosStep1Share: 'Share',
    iosStep1End: 'button in the bottom/top toolbar.',
    iosStep2Prefix: 'Scroll down the share sheet and tap',
    iosStep2Add: 'Add to Home Screen',
    iosStep3Prefix: 'Tap',
    iosStep3Add: 'Add',
    iosStep3End: 'in the top-right corner. Launch BiOn from your Home Screen icon anytime — even offline.',
    desktopLabel: 'Desktop (Chrome / Edge):',
    desktopText1: 'Click the install icon in the browser address bar (top right) or browser menu →',
    desktopText2: 'Install BiOn',
    iosLabel: 'iPhone / iPad (Safari):',
    iosNote:
      'Note: On iPhone, Safari and the Home Screen app have separate local storage — export a JSON backup before switching so you can restore it right away.',
    gotIt: 'Got it',
  },
  quickAdd: {
    title: 'Quick Add',
    description: 'Save directly to your local IndexedDB workspace',
    tabTask: 'Task',
    tabEvent: 'Event',
    tabReminder: 'Reminder',
    tabTransaction: 'Transaction',
    taskTitle: 'Task Title',
    taskTitlePlaceholder: 'e.g., Review vocabulary / Submit report',
    list: 'List',
    priority: 'Priority',
    category: 'Category',
    dueDate: 'Due Date',
    notesOptional: 'Notes (optional)',
    notesPlaceholder: 'Details or checklist context...',
    saveTask: 'Save Task',
    eventTitle: 'Event Title',
    eventTitlePlaceholder: 'e.g., Lecture / Part-time Shift',
    recurrence: 'Recurrence',
    startDate: 'Start Date',
    endDate: 'End Date',
    allDayEvent: 'All-day event',
    startTime: 'Start Time',
    endTime: 'End Time',
    saveEvent: 'Save Event',
    type: 'Type',
    expense: 'Expense',
    income: 'Income',
    amount: 'Amount',
    date: 'Date',
    txDesc: 'Description',
    txDescPlaceholder: 'e.g., Lunch / Transit / Part-time pay',
    saveTransaction: 'Save Transaction',
  },
  dashboard: {
    addEvent: 'Add Event',
    addTask: 'Add Task',
    addReminder: 'Add Reminder',
    logExpense: 'Log Expense',
    taskCompletion: 'Task Completion',
    ofDone: 'done',
    studyHoursMonth: 'Study Hours (Month)',
    sessionsCount: 'sessions',
    studyGoalSuffix: '/ 30h goal',
    studySubtitle: 'Track study, coding & coursework',
    habitsToday: 'Habits Today',
    activeCount: 'active',
    monthlyCashflow: 'Monthly Cashflow',
    inLabel: 'In',
    outLabel: 'Out',
    todaysSchedule: "Today's Schedule",
    openCalendar: 'Open Calendar',
    noEventsToday: 'No events scheduled for today.',
    scheduleEvent: 'Schedule Event',
    repeatsPrefix: 'Repeats',
    allDay: 'All day',
    todaysTasks: "Today's Tasks",
    manageTasks: 'Manage Tasks',
    noTasksToday: 'Your task list for today is clear.',
    prioritySuffix: 'priority',
    upcomingEvents7d: 'Upcoming Events (7 Days)',
    viewAll: 'View all',
    noUpcomingEvents: 'No upcoming events in the next 7 days.',
    upcomingDeadlines: 'Upcoming Deadlines',
    tasksAndExams: 'Tasks & Exams',
    noDeadlines: 'No upcoming deadlines recorded.',
    deadlineKind: 'Deadline',
    taskKindPrefix: 'Task',
    monthlyFinance: 'Monthly Finance',
    openLedger: 'Open Ledger',
    incomeLabel: 'Income',
    expensesLabel: 'Expenses',
    noTxThisMonth: 'No transactions logged this month.',
    logBtn: 'Log',
    holidaysTodayLabel: 'Today’s Holiday / Observance',
    todaysRemindersLabel: "Today's Reminders",
    manageReminders: 'Reminders',
  },
  calendar: {
    month: 'Month',
    week: 'Week',
    day: 'Day',
    viewAndFilters: 'View & Filters',
    showTasks: 'Show Tasks',
    reminders: 'Reminders',
    taskBtn: 'Task',
    eventBtn: 'Event',
    notifUnavailable: 'Browser notifications are unavailable here; in-app alerts remain active.',
    notifEnabled: 'Local reminders enabled.',
    notifDenied: 'Notification permission denied; in-app alerts will still show.',
    eventsCount: 'events',
    tasksCount: 'tasks',
    holidaysCount: 'holidays',
    remindersCount: 'reminders',
    addTask: 'Add Task',
    addEvent: 'Add Event',
    holidaysHeading: 'Holidays & Observances',
    publicHoliday: 'Public Holiday',
    observance: 'Observance',
    holidayCalendarsLabel: 'Global Holidays',
    countryShortEn: 'US',
    countryShortJa: 'JP',
    countryShortMy: 'MM',
    countryEn: 'English / US',
    countryJa: 'Japan',
    countryMy: 'Myanmar',
    eventsHeading: 'Events',
    noEventsDay: 'No events on this day.',
    tasksHeading: 'Tasks',
    noTasksDay: 'No tasks scheduled for this day.',
    remindersHeading: 'Custom Reminders',
    noRemindersDay: 'No custom reminders on this day.',
    exportPhoneIcs: 'Phone (.ics)',
    manageReminders: 'Manage',
    allDay: 'All day',
    openDay: 'Open day',
    dailyAgenda: 'Daily Agenda',
    scheduledEvents: 'Scheduled Events',
    noEventsDate: 'No events scheduled for this date.',
    noTasksDate: 'No tasks due on this date.',
    moreSuffix: 'more',
  },
  eventDialog: {
    editTitle: 'Edit Event',
    newTitle: 'New Calendar Event',
    description: 'Stored locally in IndexedDB',
    eventTitle: 'Event Title',
    titlePlaceholder: 'e.g., Database Systems Lecture / Part-time Shift',
    category: 'Category',
    recurrence: 'Recurrence',
    startDate: 'Start Date',
    endDate: 'End Date',
    allDayEvent: 'All-day event',
    noReminder: 'No reminder',
    min5: '5 min before',
    min15: '15 min before',
    min30: '30 min before',
    hour1: '1 hour before',
    day1: '1 day before',
    startTime: 'Start Time',
    endTime: 'End Time',
    notesOptional: 'Notes (optional)',
    notesPlaceholder: 'Room number, shift notes, exam topics...',
    reminderMessageLabel: 'Custom Alert Text (optional)',
    reminderMessagePlaceholder: 'e.g., Bring student ID and lab notebook',
    addToPhoneCalendar: 'Add to Phone (.ics)',
    createEvent: 'Create Event',
  },
  taskDialog: {
    editTitle: 'Edit Task',
    newTitle: 'New Task',
    description: 'Tasks with a due date automatically appear on the Calendar table',
    taskTitle: 'Task Title',
    titlePlaceholder: 'e.g., Submit assignment / Practice Kanji',
    queue: 'Queue',
    priority: 'Priority',
    category: 'Category',
    linkedEvent: 'Link to Calendar Event',
    noLinkedEvent: 'No linked event',
    dueDateLabel: 'Due Date (shows on Calendar)',
    dueTimeOptional: 'Due Time (optional)',
    descOptional: 'Description (optional)',
    descPlaceholder: 'Checklist notes or details...',
    subtasks: 'Subtasks',
    addSubtaskPlaceholder: 'Add a subtask...',
    createTask: 'Create Task',
  },
  tasks: {
    title: 'Task Manager',
    subtitle: 'Tasks with due dates automatically sync onto the Calendar table',
    viewCalendar: 'View Calendar',
    newTask: 'New Task',
    tabToday: 'Today',
    tabInbox: 'Inbox',
    tabUpcoming: 'Upcoming',
    tabCompleted: 'Completed',
    tabAll: 'All',
    searchPlaceholder: 'Search tasks...',
    allPriorities: 'All Priorities',
    sortPriority: 'Sort: Priority',
    sortDueDate: 'Sort: Due Date',
    sortNewest: 'Sort: Newest',
    emptyView: 'No tasks in this view.',
    addTask: 'Add Task',
    prioritySuffix: 'priority',
    duePrefix: 'Due',
    overdueTag: '(Overdue)',
    subtasksSuffix: 'subtasks',
    linkedEventPrefix: 'Event:',
    deleteTitle: 'Delete task?',
    deleteDescPrefix: 'Permanently remove',
  },
  study: {
    title: 'Study Tracker',
    subtitle: 'Live flip-clock timer, Pomodoro focus blocks, and subject progress',
    addSubject: 'Add Subject',
    logManually: 'Log Manually',
    stopwatch: 'Stopwatch',
    pomodoro: 'Pomodoro',
    noSubjectsOption: 'No subjects yet',
    durationLabel: 'Duration:',
    startTimer: 'Start Timer',
    resumeTimer: 'Resume Timer',
    pause: 'Pause',
    endStudy: 'End Study',
    pomodoroCompleteBtn: 'Pomodoro Complete — Save or Discard',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    allTime: 'All Time',
    subjectsTitle: 'Subjects',
    newSubjectLink: '+ New Subject',
    emptySubjectsHint: 'Add your study subjects to track progress, or quick-create one below:',
    studyHistory: 'Study History',
    allSubjects: 'All Subjects',
    emptySessions: 'No study sessions recorded yet. Start the timer above or log a session manually.',
    deletedSubject: 'Deleted Subject',
    minSuffix: 'min',
    focusMode: 'Focus Mode',
    endDialogTitle: 'End Study Session',
    endDialogDescPrefix: 'Elapsed timer:',
    endDialogDescSuffix: 'Save this session to your study log or discard it?',
    subject: 'Subject',
    createSubjectFirst: 'Create a subject first',
    minutesToSave: 'Minutes to Save',
    sessionNotesOptional: 'Session Notes (optional)',
    sessionNotesPlaceholder: 'Chapters covered, problems solved...',
    deleteDiscard: 'Delete / Discard',
    keepStudying: 'Keep Studying',
    saveSession: 'Save Session',
    needSubjectError: 'Please create or select a subject before saving.',
    savedPrefix: 'Saved',
    savedSuffix: 'min study session.',
    discardedMsg: 'Study timer session discarded.',
    editSubjectTitle: 'Edit Subject',
    newSubjectTitle: 'New Study Subject',
    subjectName: 'Subject Name',
    subjectPlaceholder: 'e.g., JLPT N1 / Cybersecurity',
    targetHours: 'Target Hours',
    color: 'Color',
    createSubject: 'Create Subject',
    manualTitle: 'Log Study Session Manually',
    pleaseCreateSubject: 'Please create a subject first',
    date: 'Date',
    durationMinutes: 'Duration (Minutes)',
    notesOptional: 'Notes (optional)',
    deleteSubjectTitle: 'Delete study subject?',
    deleteSubjectDescPrefix: 'Remove',
    deleteSubjectDescSuffix: 'and all of its logged study sessions permanently?',
    deleteSubjectConfirm: 'Delete Subject & Logs',
  },
  finance: {
    title: 'Finance & Budgets',
    subtitlePrefix: 'Manage income, expenses, and monthly category limits directly in',
    setBudget: 'Set Budget',
    addTransaction: 'Add Transaction',
    incomeLabel: 'Income',
    expensesLabel: 'Expenses',
    netCashflow: 'Net Cashflow',
    trendTitle: 'Income vs. Expenses (6-Month Trend)',
    spendingByCategory: 'Spending by Category',
    noExpensesForMonth: 'No expenses recorded for',
    spentLabel: 'Spent',
    transactionsTitle: 'Transactions',
    tabAll: 'All',
    tabExpense: 'Expense',
    tabIncome: 'Income',
    searchPlaceholder: 'Search descriptions...',
    noTxFound: 'No transactions found for',
    addFirstTx: 'Add First Transaction',
    monthlyBudgetsTitle: 'Monthly Budgets & Breakdown',
    addBudgetLink: '+ Budget',
    noBudgetsYet: 'No category spending or budgets yet for',
    setCategoryBudget: 'Set Category Budget',
    ofWord: 'of',
    overBudget: 'Over budget',
    nearLimit: 'Near limit',
    onTrack: 'On track',
    spentNoBudget: 'spent · No budget set',
    editLimit: 'Edit',
    setLimit: 'Set limit',
    editTxTitle: 'Edit Transaction',
    addTxTitle: 'Add Transaction',
    txDialogDesc: 'Saved directly in your local IndexedDB ledger',
    type: 'Type',
    amount: 'Amount',
    category: 'Category',
    date: 'Date',
    description: 'Description',
    descPlaceholder: 'e.g., Campus lunch / Part-time shift pay',
    budgetDialogTitle: 'Monthly Budget',
    budgetDialogDesc: 'Set a monthly spending limit for a category',
    expenseCategory: 'Expense Category',
    monthlyLimit: 'Monthly Limit',
    saveBudget: 'Save Budget',
    deleteTxTitle: 'Delete transaction?',
    deleteBudgetTitle: 'Delete category budget?',
    deleteBudgetConfirm: 'Delete Budget',
    recurringTitle: 'Recurring Income & Expenses',
    recurringSubtitle: 'Auto-logged on schedule when active',
    addRecurring: 'Add Recurring',
    noRecurringYet:
      'No recurring income or expenses yet. Add salary, rent, or subscriptions once to log them automatically.',
    addFirstRecurring: 'Add Recurring Rule',
    editRecurringTitle: 'Edit Recurring Transaction',
    addRecurringTitle: 'New Recurring Transaction',
    recurringDialogDesc: 'Automatically creates ledger entries on each due date.',
    recurringDescPlaceholder: 'e.g., Monthly salary / Apartment rent / Phone bill',
    frequencyLabel: 'Frequency',
    freqDaily: 'Daily',
    freqWeekly: 'Weekly',
    freqMonthly: 'Monthly',
    freqYearly: 'Yearly',
    startDateLabel: 'Start Date',
    nextDuePrefix: 'Next:',
    activeStatus: 'Active',
    pausedStatus: 'Paused',
    pauseRule: 'Pause',
    resumeRule: 'Resume',
    autoLoggedLabel: 'Auto',
    enableRecurringLabel: 'Automatically log transactions on schedule',
    deleteRecurringTitle: 'Delete recurring rule?',
    deleteRecurringDesc:
      'Past logged transactions stay in your ledger, and future auto-entries will stop.',
    totalSavedLabel: 'Total Saved',
    savedInMonthPrefix: 'Saved in',
    savingsGoalsTitle: 'Savings Goals',
    savingHistoryTitle: 'Saving History',
    newGoalBtn: 'New Goal',
    addSavingBtn: 'Add Saving',
    noSavingsGoalsYet:
      'No savings goals yet. Create separate saving pots for emergencies, travel, or business capital.',
    createFirstGoal: 'Create First Goal',
    noSavingHistoryYet: 'No saving deposits or withdrawals recorded yet.',
    addFirstSaving: 'Record First Saving',
    allGoalsOption: 'All Goals',
    targetPrefix: 'Target',
    noTargetLabel: 'No target set',
    depositBtn: '+ Save',
    withdrawBtn: '- Withdraw',
    depositType: 'Deposit',
    withdrawType: 'Withdraw',
    goalNameLabel: 'Goal Name',
    goalNamePlaceholder: 'e.g., Emergency Fund / Travel Reserve',
    targetAmountOptional: 'Target Amount (Optional)',
    initialAmountOptional: 'Initial Saved Amount (Optional)',
    colorLabel: 'Color',
    notesOptional: 'Notes (Optional)',
    newGoalTitle: 'New Savings Goal',
    editGoalTitle: 'Edit Savings Goal',
    deleteGoalTitle: 'Delete savings goal?',
    deleteGoalConfirmDesc:
      'This deletes the goal and all of its saving deposit/withdrawal history.',
    newSavingTitle: 'Record Saving',
    editSavingTitle: 'Edit Saving Entry',
    selectGoalLabel: 'Savings Goal',
    amountLabel: 'Amount',
    dateLabel: 'Date',
    noteOptional: 'Note (Optional)',
    notePlaceholder: 'e.g., Monthly saving transfer / Bonus',
    insufficientBalance: 'Withdrawal amount exceeds the current balance in this goal.',
    cannotReduceDepositBalance:
      'Cannot reduce or delete this deposit because existing withdrawals depend on its balance.',
    deleteEntryTitle: 'Delete saving entry?',
    deleteEntryConfirm: 'This will recalculate your savings goal balance.',
  },
  habits: {
    title: 'Habit Tracker',
    subtitle: 'Daily check-ins, streak tracking, and weekly/monthly consistency',
    newHabit: 'New Habit',
    today: 'Today',
    consistency7d: '7-Day Consistency',
    consistency30d: '30-Day Consistency',
    checkInTitle: 'Daily Check-In (Last 7 Days)',
    emptyState: 'No habits created yet. Build a daily routine to start tracking streaks.',
    createFirstHabit: 'Create First Habit',
    colHabit: 'Habit',
    colStreak: 'Streak',
    colActions: 'Actions',
    dayUnit: 'd',
    bestPrefix: 'best',
    editHabit: 'Edit Habit',
    habitName: 'Habit Name',
    habitPlaceholder: 'e.g., Read 20 pages / 30 min Japanese',
    category: 'Category',
    frequency: 'Frequency',
    color: 'Color',
    createHabit: 'Create Habit',
    deleteTitle: 'Delete habit?',
  },
  journal: {
    title: 'Personal Journal',
    subtitle: 'Long-form daily writing and reflection stored privately on this device',
    newEntry: 'New Entry',
    updateEntry: 'Update Entry',
    saveEntry: 'Save Entry',
    savedEntries: 'Saved Entries',
    clearDate: 'Clear date',
    searchPlaceholder: 'Search journal entries...',
    emptyAll: 'No journal entries yet. Start writing on the right.',
    emptyFiltered: 'No entries match your search or date filter.',
    charsSuffix: 'chars',
    titlePlaceholder: "Entry title (or leave blank to use today's date)...",
    moodPrefix: 'Mood:',
    wordsSuffix: 'words',
    savedLocally: 'Saved locally',
    unsaved: 'Unsaved',
    bodyPlaceholder: 'Write freely without limits — daily thoughts, study notes, events, ideas...',
    hidePrompts: 'Hide daily reflection prompts',
    showPrompts: 'Show daily reflection prompts',
    learnedLabel: 'What I learned today',
    learnedPlaceholder: 'Key takeaways, concepts, or discoveries...',
    improveLabel: 'What I should improve',
    improvePlaceholder: 'Adjustments for tomorrow...',
    deleteEntry: 'Delete Entry',
    shortcutTip: 'Tip: Press Ctrl/Cmd + S to save anytime',
    clearNew: 'Clear / New',
    saveChanges: 'Save Changes',
    deleteDialogTitle: 'Delete journal entry?',
    deleteDialogDesc: 'This permanently removes this entry from your local IndexedDB storage.',
    unsavedTitle: 'Unsaved journal changes',
    unsavedDesc: 'You have unsaved edits in the current journal entry. Save before switching?',
    keepEditing: 'Keep Editing',
    discardChanges: 'Discard Changes',
    saveContinue: 'Save & Continue',
  },
  goals: {
    title: 'Goals & Projects',
    subtitle: 'Long-term milestones, personal projects, and live progress tracking',
    newGoal: 'New Goal',
    newProject: 'New Project',
    longTermGoals: 'Long-Term Goals',
    emptyGoals: 'No goals set yet.',
    addGoal: 'Add Goal',
    targetPrefix: 'Target',
    projectsSuffix: 'project(s)',
    personalProjects: 'Personal Projects & Milestones',
    emptyProjects: 'No projects added yet.',
    createProject: 'Create Project',
    goalPrefix: 'Goal:',
    duePrefix: 'Due',
    milestonesSuffix: 'milestones',
    editGoalTitle: 'Edit Goal',
    newGoalTitle: 'New Long-Term Goal',
    goalTitle: 'Goal Title',
    goalPlaceholder: 'e.g., Pass JLPT N1 / Save emergency fund',
    category: 'Category',
    status: 'Status',
    targetDate: 'Target Date',
    progressLabel: 'Progress',
    descOptional: 'Description (optional)',
    createGoal: 'Create Goal',
    editProjectTitle: 'Edit Project',
    newProjectTitle: 'New Personal Project',
    projectTitle: 'Project Title',
    projectPlaceholder: 'e.g., Portfolio Website / Graduation Thesis',
    linkToGoal: 'Link to Goal (optional)',
    noLinkedGoal: 'No linked goal',
    autoCalculated: 'Progress auto-calculated from milestones',
    milestonesLabel: 'Milestones',
    addMilestonePlaceholder: 'Add milestone...',
    deleteGoalTitle: 'Delete goal?',
    deleteProjectTitle: 'Delete project?',
  },
  analytics: {
    title: 'Personal Analytics',
    subtitle: 'Productivity, study, habit, and financial metrics computed from your local records',
    weekly7d: 'Weekly (7d)',
    monthly30d: 'Monthly (30d)',
    studyHours: 'Study Hours',
    taskCompletion: 'Task Completion',
    habitRate: 'Habit Rate',
    goalsProjectsAvg: 'Goals & Projects Avg',
    dailyStudyHabits: 'Daily Study Hours & Habits',
    studyHoursSeries: 'Study Hours',
    habitsCheckedSeries: 'Habits Checked',
    studyBySubject: 'Study Hours by Subject',
    emptyStudy: 'Log study sessions to view subject distribution.',
    hoursSeries: 'Hours',
    incomeVsExpenses: 'Income vs. Expenses (Last 6 Months)',
    incomeSeries: 'Income',
    expensesSeries: 'Expenses',
    spendingShare: 'Spending Share',
    emptyExpenses: 'No expenses this month.',
    goalProgress: 'Goal Progress',
    emptyGoals: 'No goals added yet.',
  },
  settings: {
    savedStatus: 'Preferences saved locally to IndexedDB.',
    clearedStatus: 'All local records cleared.',
    exportEncryptedStatus: 'Encrypted backup exported. Save it safely in your device folder.',
    exportPlainStatus: 'JSON backup exported. Save it to your Files / Downloads folder.',
    restoreReplacedStatus: 'Backup restored successfully (all records replaced).',
    restoreMergedStatus: 'Backup merged into your local workspace.',
    languageCardTitle: 'Language',
    appLanguageLabel: 'Display Language (English / Myanmar / Japanese)',
    appLanguageHint: 'Switches all menus, headings, buttons, and labels across the app.',
    appearanceCardTitle: 'Appearance',
    themeModeLabel: 'Theme Mode',
    regionalCardTitle: 'Regional & Format Preferences',
    quickPresetsLabel: 'Quick Presets (English · Myanmar · Japan)',
    presetEnLabel: 'English (US)',
    presetEnSub: 'New York · $ USD',
    presetMyLabel: 'Myanmar',
    presetMySub: 'Yangon · MMK',
    presetJaLabel: 'Japan',
    presetJaSub: 'Tokyo · ¥ JPY',
    dateFormatLabel: 'Date Format (Calendar & Logs)',
    dateFormatEn: 'English (Dec 8, 2026)',
    dateFormatMy: 'Myanmar (08/12/2026)',
    dateFormatJa: 'Japan (2026年12月8日)',
    firstDayLabel: 'First Day of Week',
    monday: 'Monday',
    sunday: 'Sunday',
    currencyLabel: 'Finance Currency',
    currencyUsd: 'USD ($) — English / US',
    currencyMmk: 'MMK (Ks) — Myanmar',
    currencyJpy: 'JPY (¥) — Japan',
    timezoneLabel: 'Timezone',
    tzEn: 'America/New_York — English / US (EST/EDT)',
    tzMy: 'Asia/Yangon — Myanmar (MMT, UTC+6:30)',
    tzJa: 'Asia/Tokyo — Japan (JST, UTC+9)',
    previewCalendarDate: 'Calendar Date:',
    previewFinanceFormat: 'Finance Format:',
    holidayCalendarsLabel: 'Global Holiday Calendars (Public Holidays & Observances)',
    holidayCalendarsHint: 'Choose which real-world country calendars appear on your Calendar and Dashboard (works offline).',
    holidayCountryEn: 'English / US Holidays',
    holidayCountryJa: 'Japan Holidays',
    holidayCountryMy: 'Myanmar Holidays',
    customCategoriesTitle: 'Custom Categories',
    customCategoriesDesc:
      'Add your own categories (e.g. Tax, Medical, Utilities, Club) for Events, Finance, Tasks, Habits, and Goals.',
    customCategoryAddPlaceholder: 'New category name...',
    noCustomCategories: 'No custom categories added yet.',
    scopeEvent: 'Events',
    scopeTask: 'Tasks',
    scopeExpense: 'Expenses',
    scopeIncome: 'Income',
    scopeHabit: 'Habits',
    scopeGoal: 'Goals',
    mobileNavTitle: 'Mobile Bottom Bar (4 Pinned Tabs)',
    mobileNavDesc:
      'Choose which 4 sections appear directly on the mobile bottom bar. All other sections stay in More.',
    mobileNavCustomizeBtn: 'Customize Tabs',
    mobileNavDoneBtn: 'Done',
    mobileNavResetBtn: 'Reset Default',
    mobileNavSelectedPrefix: 'Pinned:',
    mobileNavSelectExactHint:
      'Select 4 tabs for the bottom bar. Tap a selected tab to remove it, then pick another.',
    storageCardTitle: 'Local Storage & JSON Backup',
    storageDesc:
      "All personal records stay exclusively in your browser's local IndexedDB database with zero cloud sync. Export a backup to your device folder (On My iPhone / Downloads) anytime, optionally locked with a password.",
    statEvents: 'Events',
    statTasks: 'Tasks',
    statStudyLogs: 'Study Logs',
    statHabits: 'Habits',
    statTransactions: 'Transactions',
    statRecurring: 'Recurring Rules',
    statSavings: 'Savings Goals',
    statJournal: 'Journal',
    statGoals: 'Goals',
    statProjects: 'Projects',
    statReminders: 'Reminders',
    backupTitle: 'Backup & Restore (.json)',
    backupDesc: 'Save to iPhone Files / local folder, or restore from a previous backup.',
    importRestore: 'Import / Restore',
    exportBackup: 'Export Backup',
    clearAllTitle: 'Clear All Local Data',
    clearAllDesc: 'Permanently remove events, tasks, transactions, and logs from this device.',
    clearDataBtn: 'Clear Data',
    exportDialogTitle: 'Export Local Backup',
    exportDialogDesc:
      'Save all events, tasks, study logs, habits, finance, journal, and goals as a JSON file.',
    encryptionBoxTitle: 'Optional Password Encryption (AES-256)',
    encryptionBoxDesc:
      'Leave blank to save a standard readable JSON file, or enter a password to lock the file so nobody can read your journal or finances without it.',
    exportPassLabel: 'Encryption Password (Optional)',
    exportPassPlaceholder: 'Leave blank for plain JSON...',
    exportPassConfirmLabel: 'Confirm Encryption Password',
    exportPassConfirmPlaceholder: 'Re-enter password...',
    exportPassWarning:
      'Keep this password safe — BiOn never stores it and cannot recover forgotten passwords.',
    preparing: 'Preparing...',
    exportEncryptedBtn: 'Export Encrypted Backup',
    exportPlainBtn: 'Export Plain JSON',
    passMinError: 'Password must be at least 4 characters (or leave blank for plain JSON).',
    passMismatchError: 'Passwords do not match.',
    unlockTitle: 'Unlock Encrypted Backup',
    restoreTitle: 'Restore Backup',
    selectedFilePrefix: 'Selected file:',
    unlockDesc:
      'This backup is encrypted. Enter the password used when exporting to preview and restore its data.',
    backupPassLabel: 'Backup Password',
    backupPassPlaceholder: 'Enter password...',
    decrypting: 'Decrypting...',
    unlockPreviewBtn: 'Unlock & Preview',
    backupContentsPrefix: 'Backup Contents (exported',
    restoreModeLabel: 'Restore Mode',
    restoreReplaceTitle: 'Replace all current data (Recommended)',
    restoreReplaceDesc: 'Clears current device records and restores cleanly from this backup.',
    restoreMergeTitle: 'Merge with existing data',
    restoreMergeDesc: 'Keeps existing items and adds or updates matching IDs from the backup.',
    restoring: 'Restoring...',
    restoreBtn: 'Restore Backup',
    clearDialogTitle: 'Clear all local data?',
    clearDialogDesc:
      'This permanently deletes all events, tasks, transactions, study logs, habits, journal entries, goals, and projects on this device. Settings are preserved.',
    deleteEverythingBtn: 'Delete Everything',
  },
};

const my: Translations = {
  common: {
    appName: 'BiOn',
    cancel: 'မလုပ်တော့ပါ',
    save: 'သိမ်းမည်',
    saveChanges: 'ပြင်ဆင်မှုသိမ်းမည်',
    delete: 'ဖျက်မည်',
    edit: 'ပြင်မည်',
    add: 'ထည့်မည်',
    all: 'အားလုံး',
    close: 'ပိတ်မည်',
    today: 'ယနေ့',
    optional: 'မထည့်လည်းရ',
    loadingWorkspace: 'Local Workspace ကို ဖွင့်နေပါသည်...',
    dbInitWarning: 'IndexedDB စတင်မှု သတိပေးချက်:',
    dismissReminder: 'သတိပေးချက် ပိတ်မည်',
    offlineBanner: 'အော့ဖ်လိုင်းမုဒ် — စက်တွင်းဒေတာဖြင့် အလုပ်လုပ်နေပါသည်',
    localWorkspaceBadge: 'စက်တွင်းသိမ်းဆည်းမှု · အော့ဖ်လိုင်းသုံးနိုင်သည်',
    newItem: 'အသစ်ထည့်မည်',
    quickAdd: 'အမြန်ထည့်မည်',
    allModules: 'မီနူးအားလုံး',
    more: 'အခြား',
    appearance: 'အသွင်အပြင်',
    dark: 'အမည်း',
    light: 'အလင်း',
    system: 'စနစ်အတိုင်း',
    systemDark: 'စနစ် (အမည်း)',
    systemLight: 'စနစ် (အလင်း)',
    expandSidebar: 'ဘေးဘား ချဲ့မည်',
    collapseSidebar: 'ဘေးဘား ကျုံ့မည်',
    switchThemeToLight: 'အလင်းမုဒ်သို့ ပြောင်းမည်',
    switchThemeToDark: 'အမည်းမုဒ်သို့ ပြောင်းမည်',
    allCategories: 'အမျိုးအစားအားလုံး',
    none: 'မရှိ',
    confirmDelete: 'ဖျက်ရန် အတည်ပြုမည်',
    keep: 'မဖျက်ပါ',
    pin: 'အပေါ်ဆုံးတွင် Pin ထောက်မည်',
    unpin: 'Pin ဖြုတ်မည်',
    pinned: 'Pin ထောက်ထားသည်',
    addCustomCategoryOption: '+ အမျိုးအစားအသစ် ထည့်မည်...',
    customCategoryPlaceholder: 'ဥပမာ - အခွန် (Tax), ဆေးဖိုး...',
    addCategoryBtn: 'ထည့်မည်',
    deleteCategory: 'ကိုယ်ပိုင် Category ဖျက်မည်',
    savedCustomCategories: 'သိမ်းထားသော Category များ',
    tryDemo: 'Try Demo',
    clearDemo: 'Clear Demo',
    tryDemoTitle: 'App လုပ်ဆောင်ချက်များ စမ်းကြည့်ရန် နမူနာဒေတာ ထည့်မည်',
    clearDemoTitle: 'နမူနာ Demo ဒေတာများ ပြန်ဖျက်မည်',
  },
  nav: {
    dashboard: { label: 'ပင်မစာမျက်နှာ', mobileLabel: 'ပင်မ' },
    calendar: { label: 'ပြက္ခဒိန်', mobileLabel: 'ပြက္ခဒိန်' },
    tasks: { label: 'လုပ်ငန်းတာဝန်', mobileLabel: 'တာဝန်' },
    study: { label: 'စာလေ့လာမှု', mobileLabel: 'စာကျက်' },
    finance: { label: 'ငွေစာရင်း', mobileLabel: 'ငွေစာရင်း' },
    habits: { label: 'အလေ့အကျင့်', mobileLabel: 'အလေ့အကျင့်' },
    journal: { label: 'နေ့စဉ်မှတ်တမ်း', mobileLabel: 'မှတ်တမ်း' },
    goals: { label: 'ရည်မှန်းချက်နှင့် ပရောဂျက်', mobileLabel: 'ရည်မှန်းချက်' },
    analytics: { label: 'သုံးသပ်ချက်', mobileLabel: 'တိုးတက်မှု' },
    settings: { label: 'ဆက်တင်', mobileLabel: 'ဆက်တင်' },
  },
  categories: {
    School: 'ကျောင်း',
    'Part-time Work': 'အချိန်ပိုင်းအလုပ်',
    Study: 'စာလေ့လာမှု',
    Personal: 'ကိုယ်ရေးကိုယ်တာ',
    'Important Deadline': 'အရေးကြီးနောက်ဆုံးရက်',
    Errands: 'တိုလီမိုလီကိစ္စ',
    Health: 'ကျန်းမာရေး',
    Productivity: 'အလုပ်ပြီးမြောက်မှု',
    Mindfulness: 'စိတ်ငြိမ်းချမ်းမှု',
    Career: 'အသက်မွေးဝမ်းကြောင်း',
    Education: 'ပညာရေး',
    Finance: 'ငွေကြေး',
    Food: 'အစားအသောက်',
    Transportation: 'ခရီးသွားလာရေး',
    Rent: 'အိမ်လခ',
    Shopping: 'ဈေးဝယ်',
    Entertainment: 'ဖျော်ဖြေရေး',
    Salary: 'လစာ',
    'Part-time': 'အချိန်ပိုင်းဝင်ငွေ',
    Other: 'အခြား',
  },
  priorities: {
    low: 'နိမ့်',
    medium: 'အလယ်အလတ်',
    high: 'မြင့်',
    urgent: 'အရေးကြီး',
  },
  taskStatuses: {
    today: 'ယနေ့',
    inbox: 'ဝင်စာပုံး',
    upcoming: 'လာမည့်ရက်များ',
    completed: 'ပြီးစီးပြီး',
  },
  recurrence: {
    none: 'ထပ်မလုပ်ပါ',
    daily: 'နေ့စဉ်',
    weekly: 'အပတ်စဉ်',
    monthly: 'လစဉ်',
  },
  frequencies: {
    daily: 'နေ့စဉ်',
    weekdays: 'ရုံးဖွင့်ရက်များ',
    weekly: 'အပတ်စဉ်',
  },
  moods: {
    great: 'အလွန်ကောင်း',
    good: 'ကောင်း',
    neutral: 'သာမန်',
    tired: 'ပင်ပန်း',
    stressed: 'စိတ်ဖိစီး',
  },
  goalStatuses: {
    active: 'လုပ်ဆောင်နေဆဲ',
    completed: 'ပြီးမြောက်ပြီး',
    paused: 'ခေတ္တရပ်ထား',
  },
  projectStatuses: {
    planning: 'စီစဉ်နေဆဲ',
    active: 'လုပ်ဆောင်နေဆဲ',
    on_hold: 'ဆိုင်းငံ့ထား',
    completed: 'ပြီးမြောက်ပြီး',
  },
  studyModes: {
    timer: 'အချိန်မှတ်နာရီ',
    pomodoro: 'Pomodoro',
    manual: 'ကိုယ်တိုင်ထည့်သွင်း',
  },
  reminders: {
    startsAt: 'စတင်ချိန်',
    taskDuePrefix: 'ပြီးဆုံးရမည့်တာဝန်:',
    dueAt: 'သတ်မှတ်ချိန်',
    prioritySuffix: 'ဦးစားပေး',
    snooze10m: '၁၀ မိနစ်ရွှေ့မည်',
    markDone: 'ပြီးပြီ',
    managerTitle: 'အော့ဖ်လိုင်း ကိုယ်ပိုင်သတိပေးချက်များ',
    managerDesc:
      'သတ်မှတ်ထားသော ရက်စွဲနှင့် အချိန်တွင် ပေါ်လာမည့် ကိုယ်ပိုင်စာသားကို ရေးသားနိုင်ပြီး ဖုန်းပြက္ခဒိန် (.ics) သို့လည်း တိုက်ရိုက်ထည့်နိုင်ပါသည်။',
    newReminder: 'သတိပေးချက်အသစ်',
    editReminder: 'သတိပေးချက် ပြင်ဆင်ရန်',
    reminderTitle: 'သတိပေးချက် ခေါင်းစဉ်',
    titlePlaceholder: 'ဥပမာ - ဆေးသောက်ရန် / အိမ်သို့ဖုန်းဆက်ရန်',
    customMessage: 'ပေါ်လာမည့် ကိုယ်ပိုင်စာသား',
    messagePlaceholder: 'အချိန်ရောက်လျှင် ဖုန်း/Laptop ပေါ် တက်လာစေချင်သော စာသားကို ရေးပါ...',
    date: 'ရက်စွဲ',
    time: 'အချိန်',
    repeat: 'ထပ်ကျော့မှု',
    soundChime: 'သတိပေးချက် တက်လာလျှင် အသံမြည်မည်',
    saveReminder: 'သတိပေးချက် သိမ်းမည်',
    updateReminder: 'ပြင်ဆင်မှု သိမ်းမည်',
    deviceNotifTitle: 'ဖုန်း / Laptop Notification ဖွင့်ထားမှု',
    deviceNotifGranted: 'ဖွင့်ထားပြီး — BiOn ဖွင့်ထားချိန် (သို့) App သွင်းထားချိန် အော့ဖ်လိုင်းပေါ်လာမည်',
    deviceNotifBlocked: 'Browser တွင် ပိတ်ထားသော်လည်း App အတွင်း စာသားနှင့် အသံ အလုပ်လုပ်ပါမည်',
    deviceNotifPrompt: 'Tab ပြင်ပတွင်ပါ စာတက်လာစေရန် Device Notification ကို ဖွင့်ထားနိုင်ပါသည်',
    enableAlerts: 'Notification ဖွင့်မည်',
    testAlert: 'စမ်းသပ်မည် (အသံ+စာ)',
    tabActive: 'လက်ရှိ',
    tabCompleted: 'ပြီးစီးပြီး',
    tabAll: 'အားလုံး',
    emptyActive: 'ကိုယ်ပိုင်သတိပေးချက် မရှိသေးပါ။ အထက်မှ ခလုတ်ဖြင့် အသစ်ဖန်တီးနိုင်ပါသည်။',
    emptyCompleted: 'ပြီးစီးပြီး သတိပေးချက် မရှိသေးပါ။',
    addToPhoneCal: 'ဖုန်း Calendar (.ics)',
    offlineTip:
      'အကြံပြုချက် - App/Browser ကို လုံးဝပိတ်ထားချိန်မှာပါ ဖုန်း/Laptop မှ အလိုအလျောက် မြည်စေလိုပါက "ဖုန်း Calendar (.ics)" ကို နှိပ်ပြီး Apple/Google Calendar ထဲ ထည့်ထားနိုင်ပါသည် (အင်တာနက်မလိုပါ)။',
    pausedTag: 'ပိတ်ထား',
    snoozedTag: 'ခဏရွှေ့ထား',
    soundOn: 'အသံဖွင့်',
    soundOff: 'အသံပိတ်',
    testTitle: 'BiOn အော့ဖ်လိုင်း သတိပေးချက်',
    testMessage: 'သင်ရေးသားထားသော စာသားနှင့် သတိပေးသံသည် အော့ဖ်လိုင်းတွင် ကောင်းစွာအလုပ်လုပ်နေပါပြီ။',
  },
  pwa: {
    installedStandalone: 'Install လုပ်ပြီး (Standalone)',
    installApp: 'App ထည့်သွင်းမည်',
    addToHomeScreen: 'Home Screen ထည့်မည်',
    installGuide: 'ထည့်သွင်းနည်းလမ်းညွှန်',
    dialogTitle: 'BiOn ကို Home Screen ပေါ် ထည့်သွင်းနည်း',
    dialogDesc: 'BiOn ကို iPhone, iPad သို့မဟုတ် PC တွင် အော့ဖ်လိုင်း App အဖြစ် ထည့်သွင်းအသုံးပြုပါ။',
    iosStep1Prefix: 'ဤစာမျက်နှာကို',
    iosStep1Safari: 'Safari',
    iosStep1Mid: 'ဖြင့် ဖွင့်ပြီး အောက်ခြေ/အပေါ်ရှိ',
    iosStep1Share: 'Share',
    iosStep1End: 'ခလုတ်ကို နှိပ်ပါ။',
    iosStep2Prefix: 'အောက်သို့ဆွဲချပြီး',
    iosStep2Add: 'Add to Home Screen',
    iosStep3Prefix: 'ညာဘက်အပေါ်ရှိ',
    iosStep3Add: 'Add',
    iosStep3End: 'ကို နှိပ်ပါ။ Home Screen ပေါ်မှ အချိန်မရွေး အင်တာနက်မရှိဘဲ ဖွင့်သုံးနိုင်ပါသည်။',
    desktopLabel: 'ကွန်ပျူတာ (Chrome / Edge):',
    desktopText1: 'Address bar ညာဘက်ရှိ Install icon သို့မဟုတ် Browser menu →',
    desktopText2: 'Install BiOn',
    iosLabel: 'iPhone / iPad (Safari):',
    iosNote:
      'မှတ်ချက် — iPhone တွင် Safari နှင့် Home Screen App တို့၏ Storage သည် သီးခြားစီဖြစ်သောကြောင့် မပြောင်းမီ JSON Backup ထုတ်ထားပါ။',
    gotIt: 'နားလည်ပါပြီ',
  },
  quickAdd: {
    title: 'အမြန်ထည့်သွင်းရန်',
    description: 'စက်တွင်း IndexedDB ထဲသို့ တိုက်ရိုက်သိမ်းဆည်းပါမည်',
    tabTask: 'တာဝန်',
    tabEvent: 'အစီအစဉ်',
    tabReminder: 'သတိပေးချက်',
    tabTransaction: 'ငွေစာရင်း',
    taskTitle: 'တာဝန်ခေါင်းစဉ်',
    taskTitlePlaceholder: 'ဥပမာ - ဝေါဟာရပြန်ကျက်ရန် / စာတမ်းတင်ရန်',
    list: 'စာရင်း',
    priority: 'ဦးစားပေးအဆင့်',
    category: 'အမျိုးအစား',
    dueDate: 'ပြီးဆုံးရမည့်ရက်',
    notesOptional: 'မှတ်စု (မထည့်လည်းရ)',
    notesPlaceholder: 'အသေးစိတ်အချက်အလက်များ...',
    saveTask: 'တာဝန်သိမ်းမည်',
    eventTitle: 'အစီအစဉ်ခေါင်းစဉ်',
    eventTitlePlaceholder: 'ဥပမာ - အတန်းချိန် / အချိန်ပိုင်းအလုပ်',
    recurrence: 'ထပ်ကျော့မှု',
    startDate: 'စတင်ရက်',
    endDate: 'ပြီးဆုံးရက်',
    allDayEvent: 'တစ်နေကုန် အစီအစဉ်',
    startTime: 'စတင်ချိန်',
    endTime: 'ပြီးဆုံးချိန်',
    saveEvent: 'အစီအစဉ်သိမ်းမည်',
    type: 'အမျိုးအစား',
    expense: 'အသုံးစရိတ်',
    income: 'ဝင်ငွေ',
    amount: 'ပမာဏ',
    date: 'ရက်စွဲ',
    txDesc: 'အကြောင်းအရာ',
    txDescPlaceholder: 'ဥပမာ - နေ့လယ်စာ / ဘတ်စ်ကားခ / လစာ',
    saveTransaction: 'ငွေစာရင်းသိမ်းမည်',
  },
  dashboard: {
    addEvent: 'အစီအစဉ်ထည့်',
    addTask: 'တာဝန်ထည့်',
    addReminder: 'သတိပေးချက်ထည့်',
    logExpense: 'အသုံးစရိတ်မှတ်',
    taskCompletion: 'တာဝန်ပြီးစီးမှု',
    ofDone: 'ပြီးစီး',
    studyHoursMonth: 'စာလေ့လာချိန် (ယခုလ)',
    sessionsCount: 'ကြိမ်',
    studyGoalSuffix: '/ 30h ပန်းတိုင်',
    studySubtitle: 'စာကျက်ချိန်နှင့် သင်တန်းများ မှတ်တမ်း',
    habitsToday: 'ယနေ့ အလေ့အကျင့်',
    activeCount: 'ခု',
    monthlyCashflow: 'လစဉ် ငွေဝင်/ထွက်',
    inLabel: 'ဝင်',
    outLabel: 'ထွက်',
    todaysSchedule: 'ယနေ့ အစီအစဉ်များ',
    openCalendar: 'ပြက္ခဒိန်ဖွင့်မည်',
    noEventsToday: 'ယနေ့အတွက် အစီအစဉ် မရှိသေးပါ။',
    scheduleEvent: 'အစီအစဉ်ထည့်မည်',
    repeatsPrefix: 'ထပ်ကျော့',
    allDay: 'တစ်နေကုန်',
    todaysTasks: 'ယနေ့ တာဝန်များ',
    manageTasks: 'တာဝန်များစီမံမည်',
    noTasksToday: 'ယနေ့အတွက် တာဝန်များ ရှင်းလင်းနေပါသည်။',
    prioritySuffix: 'ဦးစားပေး',
    upcomingEvents7d: 'လာမည့် ၇ ရက်အတွင်း အစီအစဉ်များ',
    viewAll: 'အားလုံးကြည့်',
    noUpcomingEvents: 'လာမည့် ၇ ရက်အတွင်း အစီအစဉ် မရှိပါ။',
    upcomingDeadlines: 'နီးကပ်နေသော နောက်ဆုံးရက်များ',
    tasksAndExams: 'တာဝန်နှင့် စာမေးပွဲများ',
    noDeadlines: 'နောက်ဆုံးရက် သတ်မှတ်ထားမှု မရှိသေးပါ။',
    deadlineKind: 'နောက်ဆုံးရက်',
    taskKindPrefix: 'တာဝန်',
    monthlyFinance: 'လစဉ်ငွေစာရင်း',
    openLedger: 'စာရင်းဖွင့်မည်',
    incomeLabel: 'ဝင်ငွေ',
    expensesLabel: 'အသုံးစရိတ်',
    noTxThisMonth: 'ယခုလအတွင်း ငွေစာရင်း မသွင်းရသေးပါ။',
    logBtn: 'မှတ်မည်',
    holidaysTodayLabel: 'ယနေ့ အများပြည်သူပိတ်ရက် / အထိမ်းအမှတ်နေ့',
    todaysRemindersLabel: 'ယနေ့ သတိပေးချက်များ',
    manageReminders: 'သတိပေးချက်များ',
  },
  calendar: {
    month: 'လ',
    week: 'အပတ်',
    day: 'နေ့',
    viewAndFilters: 'မြင်ကွင်းနှင့် စစ်ထုတ်မှု',
    showTasks: 'တာဝန်များပြမည်',
    reminders: 'သတိပေးချက်',
    taskBtn: 'တာဝန်',
    eventBtn: 'အစီအစဉ်',
    notifUnavailable: 'Browser notification မရနိုင်ပါ။ App အတွင်း သတိပေးချက် ဆက်ပြပါမည်။',
    notifEnabled: 'စက်တွင်း သတိပေးချက် ဖွင့်လိုက်ပါပြီ။',
    notifDenied: 'Notification ခွင့်ပြုချက် ပိတ်ထားသော်လည်း App အတွင်း သတိပေးချက် ပြပါမည်။',
    eventsCount: 'အစီအစဉ်',
    tasksCount: 'တာဝန်',
    holidaysCount: 'ပိတ်ရက်',
    remindersCount: 'သတိပေးချက်',
    addTask: 'တာဝန်ထည့်',
    addEvent: 'အစီအစဉ်ထည့်',
    holidaysHeading: 'အများပြည်သူပိတ်ရက်နှင့် အထိမ်းအမှတ်နေ့များ',
    publicHoliday: 'အများပြည်သူပိတ်ရက်',
    observance: 'အထိမ်းအမှတ်နေ့',
    holidayCalendarsLabel: 'နိုင်ငံတကာ ပိတ်ရက်များ',
    countryShortEn: 'US',
    countryShortJa: 'JP',
    countryShortMy: 'MM',
    countryEn: 'English / US',
    countryJa: 'ဂျပန် (Japan)',
    countryMy: 'မြန်မာ (Myanmar)',
    eventsHeading: 'အစီအစဉ်များ',
    noEventsDay: 'ဤနေ့တွင် အစီအစဉ် မရှိပါ။',
    tasksHeading: 'တာဝန်များ',
    noTasksDay: 'ဤနေ့တွင် တာဝန် မရှိပါ။',
    remindersHeading: 'ကိုယ်ပိုင်သတိပေးချက်များ',
    noRemindersDay: 'ဤနေ့အတွက် သတိပေးချက် မရှိပါ။',
    exportPhoneIcs: 'ဖုန်း Calendar (.ics)',
    manageReminders: 'စီမံမည်',
    allDay: 'တစ်နေကုန်',
    openDay: 'အားလပ်ရက်',
    dailyAgenda: 'နေ့စဉ်အစီအစဉ်',
    scheduledEvents: 'စီစဉ်ထားသော အစီအစဉ်များ',
    noEventsDate: 'ဤရက်စွဲအတွက် အစီအစဉ် မရှိပါ။',
    noTasksDate: 'ဤရက်စွဲတွင် ပြီးဆုံးရမည့် တာဝန် မရှိပါ။',
    moreSuffix: 'ခုထပ်ရှိ',
  },
  eventDialog: {
    editTitle: 'အစီအစဉ် ပြင်ဆင်ရန်',
    newTitle: 'ပြက္ခဒိန် အစီအစဉ်အသစ်',
    description: 'စက်တွင်း IndexedDB တွင် သိမ်းဆည်းပါမည်',
    eventTitle: 'အစီအစဉ်ခေါင်းစဉ်',
    titlePlaceholder: 'ဥပမာ - Database အတန်း / အချိန်ပိုင်းအလုပ်',
    category: 'အမျိုးအစား',
    recurrence: 'ထပ်ကျော့မှု',
    startDate: 'စတင်ရက်',
    endDate: 'ပြီးဆုံးရက်',
    allDayEvent: 'တစ်နေကုန် အစီအစဉ်',
    noReminder: 'သတိပေးချက် မထားပါ',
    min5: '၅ မိနစ်အလို',
    min15: '၁၅ မိနစ်အလို',
    min30: '၃၀ မိနစ်အလို',
    hour1: '၁ နာရီအလို',
    day1: '၁ ရက်အလို',
    startTime: 'စတင်ချိန်',
    endTime: 'ပြီးဆုံးချိန်',
    notesOptional: 'မှတ်စု (မထည့်လည်းရ)',
    notesPlaceholder: 'အခန်းနံပါတ်၊ အလုပ်ချိန်မှတ်စု...',
    reminderMessageLabel: 'သတိပေးစာသား (မထည့်လည်းရ)',
    reminderMessagePlaceholder: 'ဥပမာ - ကျောင်းသားကတ်နှင့် စာအုပ်ယူသွားရန်',
    addToPhoneCalendar: 'ဖုန်းပြက္ခဒိန် (.ics)',
    createEvent: 'အစီအစဉ်ဖန်တီးမည်',
  },
  taskDialog: {
    editTitle: 'တာဝန် ပြင်ဆင်ရန်',
    newTitle: 'တာဝန်အသစ်',
    description: 'ပြီးဆုံးရက် ထည့်ထားသော တာဝန်များ ပြက္ခဒိန်ပေါ်တွင် အလိုအလျောက် ပေါ်ပါမည်',
    taskTitle: 'တာဝန်ခေါင်းစဉ်',
    titlePlaceholder: 'ဥပမာ - Assignment တင်ရန် / Kanji လေ့ကျင့်ရန်',
    queue: 'စာရင်းအုပ်စု',
    priority: 'ဦးစားပေးအဆင့်',
    category: 'အမျိုးအစား',
    linkedEvent: 'ပြက္ခဒိန် အစီအစဉ်နှင့် ချိတ်ဆက်ရန်',
    noLinkedEvent: 'ချိတ်ဆက်ထားခြင်း မရှိပါ',
    dueDateLabel: 'ပြီးဆုံးရက် (ပြက္ခဒိန်တွင် ပြမည်)',
    dueTimeOptional: 'အချိန် (မထည့်လည်းရ)',
    descOptional: 'အသေးစိတ် (မထည့်လည်းရ)',
    descPlaceholder: 'မှတ်စု သို့မဟုတ် အသေးစိတ်အချက်...',
    subtasks: 'တာဝန်ခွဲများ',
    addSubtaskPlaceholder: 'တာဝန်ခွဲ ထည့်ရန်...',
    createTask: 'တာဝန်ဖန်တီးမည်',
  },
  tasks: {
    title: 'တာဝန်စီမံခန့်ခွဲမှု',
    subtitle: 'ပြီးဆုံးရက် ထည့်ထားသော တာဝန်များ ပြက္ခဒိန်နှင့် အလိုအလျောက် ချိတ်ဆက်ပါသည်',
    viewCalendar: 'ပြက္ခဒိန်ကြည့်မည်',
    newTask: 'တာဝန်အသစ်',
    tabToday: 'ယနေ့',
    tabInbox: 'ဝင်စာပုံး',
    tabUpcoming: 'လာမည့်ရက်',
    tabCompleted: 'ပြီးစီးပြီး',
    tabAll: 'အားလုံး',
    searchPlaceholder: 'တာဝန် ရှာဖွေရန်...',
    allPriorities: 'ဦးစားပေးအားလုံး',
    sortPriority: 'စီစဉ်မှု: ဦးစားပေး',
    sortDueDate: 'စီစဉ်မှု: ပြီးဆုံးရက်',
    sortNewest: 'စီစဉ်မှု: အသစ်ဆုံး',
    emptyView: 'ဤစာရင်းတွင် တာဝန် မရှိသေးပါ။',
    addTask: 'တာဝန်ထည့်မည်',
    prioritySuffix: 'ဦးစားပေး',
    duePrefix: 'ရက်စွဲ',
    overdueTag: '(ရက်လွန်)',
    subtasksSuffix: 'တာဝန်ခွဲ',
    linkedEventPrefix: 'အစီအစဉ်:',
    deleteTitle: 'တာဝန်ကို ဖျက်မလား?',
    deleteDescPrefix: 'အပြီးတိုင် ဖျက်ပစ်မည်:',
  },
  study: {
    title: 'စာလေ့လာမှု မှတ်တမ်း',
    subtitle: 'Flip-clock နာရီ၊ Pomodoro စနစ်နှင့် ဘာသာရပ်အလိုက် တိုးတက်မှု',
    addSubject: 'ဘာသာရပ်ထည့်',
    logManually: 'ကိုယ်တိုင်မှတ်တမ်းတင်',
    stopwatch: 'Stopwatch',
    pomodoro: 'Pomodoro',
    noSubjectsOption: 'ဘာသာရပ် မရှိသေးပါ',
    durationLabel: 'ကြာချိန်:',
    startTimer: 'စတင်မည်',
    resumeTimer: 'ဆက်လုပ်မည်',
    pause: 'ခဏရပ်',
    endStudy: 'စာကျက်ချိန်ရပ်မည်',
    pomodoroCompleteBtn: 'Pomodoro ပြီးဆုံး — သိမ်းမည် သို့မဟုတ် ပယ်ဖျက်မည်',
    thisWeek: 'ယခုအပတ်',
    thisMonth: 'ယခုလ',
    allTime: 'စုစုပေါင်း',
    subjectsTitle: 'ဘာသာရပ်များ',
    newSubjectLink: '+ ဘာသာရပ်အသစ်',
    emptySubjectsHint: 'တိုးတက်မှု မှတ်တမ်းတင်ရန် ဘာသာရပ်ထည့်ပါ (သို့) အောက်မှ အမြန်ဖန်တီးပါ -',
    studyHistory: 'စာလေ့လာမှု မှတ်တမ်း',
    allSubjects: 'ဘာသာရပ်အားလုံး',
    emptySessions: 'စာလေ့လာမှု မှတ်တမ်း မရှိသေးပါ။ နာရီစဖွင့်ပါ သို့မဟုတ် ကိုယ်တိုင်ထည့်သွင်းပါ။',
    deletedSubject: 'ဖျက်ပြီးဘာသာရပ်',
    minSuffix: 'မိနစ်',
    focusMode: 'အာရုံစိုက်မုဒ်',
    endDialogTitle: 'စာလေ့လာမှု အဆုံးသတ်မည်',
    endDialogDescPrefix: 'ကြာမြင့်ချိန်:',
    endDialogDescSuffix: 'ဤမှတ်တမ်းကို သိမ်းမလား သို့မဟုတ် ပယ်ဖျက်မလား?',
    subject: 'ဘာသာရပ်',
    createSubjectFirst: 'ဘာသာရပ် အရင်ဖန်တီးပါ',
    minutesToSave: 'သိမ်းမည့် မိနစ်',
    sessionNotesOptional: 'မှတ်စု (မထည့်လည်းရ)',
    sessionNotesPlaceholder: 'လေ့လာခဲ့သော အခန်းများ...',
    deleteDiscard: 'ဖျက် / မသိမ်းပါ',
    keepStudying: 'ဆက်ကျက်မည်',
    saveSession: 'မှတ်တမ်းသိမ်းမည်',
    needSubjectError: 'မသိမ်းမီ ဘာသာရပ်တစ်ခု ရွေးချယ် သို့မဟုတ် ဖန်တီးပါ။',
    savedPrefix: 'စာလေ့လာချိန်',
    savedSuffix: 'မိနစ် သိမ်းဆည်းပြီးပါပြီ။',
    discardedMsg: 'စာလေ့လာချိန် မှတ်တမ်းကို ပယ်ဖျက်လိုက်ပါပြီ။',
    editSubjectTitle: 'ဘာသာရပ် ပြင်ဆင်ရန်',
    newSubjectTitle: 'ဘာသာရပ်အသစ်',
    subjectName: 'ဘာသာရပ်အမည်',
    subjectPlaceholder: 'ဥပမာ - JLPT N1 / Cybersecurity',
    targetHours: 'ရည်မှန်းနာရီ',
    color: 'အရောင်',
    createSubject: 'ဘာသာရပ်ဖန်တီးမည်',
    manualTitle: 'စာလေ့လာမှု ကိုယ်တိုင်ထည့်သွင်းရန်',
    pleaseCreateSubject: 'ဘာသာရပ် အရင်ဖန်တီးပါ',
    date: 'ရက်စွဲ',
    durationMinutes: 'ကြာချိန် (မိနစ်)',
    notesOptional: 'မှတ်စု (မထည့်လည်းရ)',
    deleteSubjectTitle: 'ဘာသာရပ် ဖျက်မလား?',
    deleteSubjectDescPrefix: '',
    deleteSubjectDescSuffix: 'နှင့် ၎င်း၏ စာလေ့လာမှု မှတ်တမ်းအားလုံးကို အပြီးတိုင် ဖျက်မလား?',
    deleteSubjectConfirm: 'ဘာသာရပ်နှင့် မှတ်တမ်းဖျက်မည်',
  },
  finance: {
    title: 'ငွေစာရင်းနှင့် ဘတ်ဂျက်',
    subtitlePrefix: 'ဝင်ငွေ၊ အသုံးစရိတ်နှင့် လစဉ်ဘတ်ဂျက်များကို စီမံပါ · ငွေကြေး:',
    setBudget: 'ဘတ်ဂျက်သတ်မှတ်',
    addTransaction: 'ငွေစာရင်းထည့်',
    incomeLabel: 'ဝင်ငွေ',
    expensesLabel: 'အသုံးစရိတ်',
    netCashflow: 'လက်ကျန်ငွေ',
    trendTitle: 'ဝင်ငွေနှင့် အသုံးစရိတ် (၆ လတာ)',
    spendingByCategory: 'အမျိုးအစားအလိုက် အသုံးစရိတ်',
    noExpensesForMonth: 'အသုံးစရိတ် မှတ်တမ်း မရှိသေးပါ -',
    spentLabel: 'သုံးစွဲငွေ',
    transactionsTitle: 'ငွေစာရင်းမှတ်တမ်း',
    tabAll: 'အားလုံး',
    tabExpense: 'ထွက်ငွေ',
    tabIncome: 'ဝင်ငွေ',
    searchPlaceholder: 'အကြောင်းအရာ ရှာဖွေရန်...',
    noTxFound: 'ငွေစာရင်း မတွေ့ပါ -',
    addFirstTx: 'ပထမဆုံးစာရင်းထည့်မည်',
    monthlyBudgetsTitle: 'လစဉ် ဘတ်ဂျက်နှင့် ခွဲခြမ်းစိတ်ဖြာမှု',
    addBudgetLink: '+ ဘတ်ဂျက်',
    noBudgetsYet: 'ဘတ်ဂျက် သို့မဟုတ် အသုံးစရိတ် မရှိသေးပါ -',
    setCategoryBudget: 'ဘတ်ဂျက်သတ်မှတ်မည်',
    ofWord: '/',
    overBudget: 'ဘတ်ဂျက်ကျော်',
    nearLimit: 'သတ်မှတ်ချက်နီး',
    onTrack: 'ပုံမှန်',
    spentNoBudget: 'သုံးပြီး · ဘတ်ဂျက်မရှိသေး',
    editLimit: 'ပြင်မည်',
    setLimit: 'ကန့်သတ်မည်',
    editTxTitle: 'ငွေစာရင်း ပြင်ဆင်ရန်',
    addTxTitle: 'ငွေစာရင်း ထည့်သွင်းရန်',
    txDialogDesc: 'စက်တွင်း IndexedDB စာရင်းထဲသို့ တိုက်ရိုက်သိမ်းဆည်းပါမည်',
    type: 'အမျိုးအစား',
    amount: 'ပမာဏ',
    category: 'ကဏ္ဍ',
    date: 'ရက်စွဲ',
    description: 'အကြောင်းအရာ',
    descPlaceholder: 'ဥပမာ - နေ့လယ်စာ / အချိန်ပိုင်းလစာ',
    budgetDialogTitle: 'လစဉ်ဘတ်ဂျက်',
    budgetDialogDesc: 'အမျိုးအစားအလိုက် လစဉ်အသုံးစရိတ် ကန့်သတ်ချက် သတ်မှတ်ပါ',
    expenseCategory: 'အသုံးစရိတ် အမျိုးအစား',
    monthlyLimit: 'လစဉ်ကန့်သတ်ငွေ',
    saveBudget: 'ဘတ်ဂျက်သိမ်းမည်',
    deleteTxTitle: 'ငွေစာရင်း ဖျက်မလား?',
    deleteBudgetTitle: 'ဘတ်ဂျက် ဖျက်မလား?',
    deleteBudgetConfirm: 'ဘတ်ဂျက်ဖျက်မည်',
    recurringTitle: 'လစဉ် ပုံသေငွေစာရင်းများ (Recurring)',
    recurringSubtitle: 'ဖွင့်ထားပါက သတ်မှတ်ရက်ရောက်တိုင်း အလိုအလျောက် စာရင်းသွင်းပေးပါမည်',
    addRecurring: 'ပုံသေစာရင်းထည့်',
    noRecurringYet:
      'ပုံသေ ဝင်ငွေ/ထွက်ငွေ မထည့်ရသေးပါ။ လစာ၊ အခန်းခ၊ ဖုန်းဘေလ် သို့မဟုတ် Subscription များကို တစ်ခါထည့်ထားရုံဖြင့် အလိုအလျောက် စာရင်းသွင်းပေးပါမည်။',
    addFirstRecurring: 'ပုံသေစာရင်း စတင်ထည့်မည်',
    editRecurringTitle: 'ပုံသေငွေစာရင်း ပြင်ဆင်ရန်',
    addRecurringTitle: 'ပုံသေငွေစာရင်း အသစ်ထည့်ရန်',
    recurringDialogDesc: 'သတ်မှတ်ရက် ရောက်ရှိတိုင်း ငွေစာရင်းထဲသို့ အလိုအလျောက် ထည့်သွင်းပေးပါမည်။',
    recurringDescPlaceholder: 'ဥပမာ - လစာ / အခန်းခ / ဖုန်းဘေလ်',
    frequencyLabel: 'အကြိမ်အရေအတွက်',
    freqDaily: 'နေ့စဉ်',
    freqWeekly: 'အပတ်စဉ်',
    freqMonthly: 'လစဉ်',
    freqYearly: 'နှစ်စဉ်',
    startDateLabel: 'စတင်မည့်ရက်စွဲ',
    nextDuePrefix: 'နောက်တစ်ကြိမ်:',
    activeStatus: 'ဖွင့်ထား',
    pausedStatus: 'ခေတ္တရပ်ထား',
    pauseRule: 'ရပ်ထားမည်',
    resumeRule: 'ပြန်ဖွင့်မည်',
    autoLoggedLabel: 'အလိုအလျောက်',
    enableRecurringLabel: 'သတ်မှတ်ရက်ရောက်တိုင်း အလိုအလျောက် စာရင်းသွင်းမည်',
    deleteRecurringTitle: 'ပုံသေစာရင်း ဖျက်မလား?',
    deleteRecurringDesc:
      'ယခင်သွင်းပြီးသား ငွေစာရင်းမှတ်တမ်းများ ဆက်ရှိနေမည်ဖြစ်ပြီး နောက်ထပ်အလိုအလျောက် ထည့်ခြင်းကိုသာ ရပ်တန့်ပါမည်။',
    totalSavedLabel: 'စုစုပေါင်း စုငွေ',
    savedInMonthPrefix: 'စုမိငွေ',
    savingsGoalsTitle: 'ငွေစုပန်းတိုင်များ (Savings Goals)',
    savingHistoryTitle: 'ငွေစု / ထုတ် မှတ်တမ်း',
    newGoalBtn: 'ပန်းတိုင်အသစ်',
    addSavingBtn: 'စုငွေထည့်',
    noSavingsGoalsYet:
      'ငွေစုပန်းတိုင် မရှိသေးပါ။ အရေးပေါ်ရန်ပုံငွေ၊ ခရီးစရိတ် သို့မဟုတ် လုပ်ငန်းရင်းနှီးငွေအတွက် သီးသန့်စုဘူးများ ဖန်တီးနိုင်ပါသည်။',
    createFirstGoal: 'ပထမဆုံး ပန်းတိုင်ဖန်တီးမည်',
    noSavingHistoryYet: 'စုငွေ ထည့်သွင်းခြင်း သို့မဟုတ် ထုတ်ယူခြင်း မှတ်တမ်း မရှိသေးပါ။',
    addFirstSaving: 'ပထမဆုံး စုငွေထည့်မည်',
    allGoalsOption: 'ပန်းတိုင်အားလုံး',
    targetPrefix: 'ပစ်မှတ်',
    noTargetLabel: 'ပစ်မှတ်မသတ်မှတ်ထား',
    depositBtn: '+ စုမည်',
    withdrawBtn: '- ထုတ်မည်',
    depositType: 'စုငွေထည့်',
    withdrawType: 'ပြန်ထုတ်',
    goalNameLabel: 'ပန်းတိုင်အမည်',
    goalNamePlaceholder: 'ဥပမာ - အရေးပေါ်ရန်ပုံငွေ / ခရီးစရိတ်',
    targetAmountOptional: 'ပစ်မှတ်ပမာဏ (မထည့်လည်းရ)',
    initialAmountOptional: 'ကနဦး စုငွေပမာဏ (မထည့်လည်းရ)',
    colorLabel: 'အရောင်',
    notesOptional: 'မှတ်ချက် (မထည့်လည်းရ)',
    newGoalTitle: 'ငွေစုပန်းတိုင် အသစ်',
    editGoalTitle: 'ငွေစုပန်းတိုင် ပြင်ဆင်ရန်',
    deleteGoalTitle: 'ငွေစုပန်းတိုင် ဖျက်မလား?',
    deleteGoalConfirmDesc:
      'ဤပန်းတိုင်နှင့် ၎င်းနှင့်သက်ဆိုင်သော စုငွေထည့်/ထုတ် မှတ်တမ်းအားလုံး ဖျက်သိမ်းခံရပါမည်။',
    newSavingTitle: 'စုငွေ မှတ်တမ်းသွင်းရန်',
    editSavingTitle: 'စုငွေမှတ်တမ်း ပြင်ဆင်ရန်',
    selectGoalLabel: 'ငွေစုပန်းတိုင်',
    amountLabel: 'ပမာဏ',
    dateLabel: 'ရက်စွဲ',
    noteOptional: 'မှတ်ချက် (မထည့်လည်းရ)',
    notePlaceholder: 'ဥပမာ - လစဉ်စုငွေ / အပိုဆုငွေ',
    insufficientBalance: 'ထုတ်ယူလိုသော ပမာဏသည် ဤပန်းတိုင်ရှိ လက်ကျန်စုငွေထက် ကျော်လွန်နေပါသည်။',
    cannotReduceDepositBalance:
      'ဤစုငွေကို ပြန်ထုတ်ထားပြီးသား မှတ်တမ်းများ ရှိနေသဖြင့် ပမာဏလျှော့ချခြင်း သို့မဟုတ် ဖျက်သိမ်းခြင်း မပြုလုပ်နိုင်ပါ။',
    deleteEntryTitle: 'စုငွေမှတ်တမ်း ဖျက်မလား?',
    deleteEntryConfirm: 'ဤမှတ်တမ်းကိုဖျက်ပါက စုငွေပန်းတိုင် လက်ကျန်ကို ပြန်လည်တွက်ချက်ပါမည်။',
  },
  habits: {
    title: 'အလေ့အကျင့် မှတ်တမ်း',
    subtitle: 'နေ့စဉ် အမှန်ခြစ်ခြင်း၊ ဆက်တိုက်ရက် (Streak) နှင့် လစဉ်တည်မြဲမှု',
    newHabit: 'အလေ့အကျင့်အသစ်',
    today: 'ယနေ့',
    consistency7d: '၇ ရက်တာ တည်မြဲမှု',
    consistency30d: '၃၀ ရက်တာ တည်မြဲမှု',
    checkInTitle: 'နေ့စဉ် စစ်ဆေးမှု (လွန်ခဲ့သော ၇ ရက်)',
    emptyState: 'အလေ့အကျင့် မရှိသေးပါ။ နေ့စဉ်အလေ့အကျင့်တစ်ခု ဖန်တီးပြီး စတင်လိုက်ပါ။',
    createFirstHabit: 'ပထမဆုံး အလေ့အကျင့် ဖန်တီးမည်',
    colHabit: 'အလေ့အကျင့်',
    colStreak: 'ဆက်တိုက်',
    colActions: 'လုပ်ဆောင်ချက်',
    dayUnit: 'ရက်',
    bestPrefix: 'အများဆုံး',
    editHabit: 'အလေ့အကျင့် ပြင်ရန်',
    habitName: 'အလေ့အကျင့် အမည်',
    habitPlaceholder: 'ဥပမာ - စာမျက်နှာ ၂၀ ဖတ်ရန် / မိနစ် ၃၀ ဂျပန်စာ',
    category: 'အမျိုးအစား',
    frequency: 'အကြိမ်ရေ',
    color: 'အရောင်',
    createHabit: 'ဖန်တီးမည်',
    deleteTitle: 'အလေ့အကျင့် ဖျက်မလား?',
  },
  journal: {
    title: 'ကိုယ်ရေး နေ့စဉ်မှတ်တမ်း',
    subtitle: 'နေ့စဉ်အတွေးအမြင်နှင့် သုံးသပ်ချက်များကို စက်တွင်း၌သာ သီးသန့်သိမ်းဆည်းပါသည်',
    newEntry: 'မှတ်တမ်းအသစ်',
    updateEntry: 'ပြင်ဆင်သိမ်းမည်',
    saveEntry: 'သိမ်းဆည်းမည်',
    savedEntries: 'သိမ်းထားသော မှတ်တမ်းများ',
    clearDate: 'ရက်စွဲရှင်းမည်',
    searchPlaceholder: 'မှတ်တမ်း ရှာဖွေရန်...',
    emptyAll: 'မှတ်တမ်း မရှိသေးပါ။ ညာဘက်တွင် စတင်ရေးသားနိုင်ပါသည်။',
    emptyFiltered: 'ရှာဖွေမှုနှင့် ကိုက်ညီသော မှတ်တမ်း မရှိပါ။',
    charsSuffix: 'လုံး',
    titlePlaceholder: 'ခေါင်းစဉ် (မရေးလျှင် ယနေ့ရက်စွဲကို အသုံးပြုပါမည်)...',
    moodPrefix: 'စိတ်ခံစားချက်:',
    wordsSuffix: 'လုံး',
    savedLocally: 'စက်တွင်းသိမ်းပြီး',
    unsaved: 'မသိမ်းရသေး',
    bodyPlaceholder: 'နေ့စဉ်အတွေးများ၊ စာမှတ်စုများ၊ အကြံဉာဏ်များကို လွတ်လပ်စွာ ရေးသားပါ...',
    hidePrompts: 'နေ့စဉ်သုံးသပ်ချက် မေးခွန်းများ ဖျောက်မည်',
    showPrompts: 'နေ့စဉ်သုံးသပ်ချက် မေးခွန်းများ ပြမည်',
    learnedLabel: 'ယနေ့ သင်ယူရရှိခဲ့သည်များ',
    learnedPlaceholder: 'အဓိက မှတ်သားမိသည့် အချက်များ...',
    improveLabel: 'တိုးတက်အောင် ပြင်ဆင်သင့်သည်များ',
    improvePlaceholder: 'မနက်ဖြန်အတွက် ပြင်ဆင်ရန်...',
    deleteEntry: 'မှတ်တမ်းဖျက်မည်',
    shortcutTip: 'အကြံပြုချက် - Ctrl/Cmd + S နှိပ်ပြီး အချိန်မရွေး သိမ်းနိုင်ပါသည်',
    clearNew: 'ရှင်းလင်း / အသစ်ရေး',
    saveChanges: 'ပြင်ဆင်မှုသိမ်းမည်',
    deleteDialogTitle: 'မှတ်တမ်းကို ဖျက်မလား?',
    deleteDialogDesc: 'ဤမှတ်တမ်းကို စက်တွင်း IndexedDB မှ အပြီးတိုင် ဖျက်ပစ်ပါမည်။',
    unsavedTitle: 'မသိမ်းရသေးသော ပြင်ဆင်မှုများ ရှိနေပါသည်',
    unsavedDesc: 'မပြောင်းမီ လက်ရှိမှတ်တမ်းကို သိမ်းဆည်းလိုပါသလား?',
    keepEditing: 'ဆက်ရေးမည်',
    discardChanges: 'မသိမ်းဘဲ ထွက်မည်',
    saveContinue: 'သိမ်းပြီး ဆက်သွားမည်',
  },
  goals: {
    title: 'ရည်မှန်းချက်နှင့် ပရောဂျက်များ',
    subtitle: 'ရေရှည်ရည်မှန်းချက်များ၊ ကိုယ်ပိုင်ပရောဂျက်များနှင့် တိုးတက်မှု မှတ်တမ်း',
    newGoal: 'ရည်မှန်းချက်အသစ်',
    newProject: 'ပရောဂျက်အသစ်',
    longTermGoals: 'ရေရှည် ရည်မှန်းချက်များ',
    emptyGoals: 'ရည်မှန်းချက် မထည့်ရသေးပါ။',
    addGoal: 'ရည်မှန်းချက်ထည့်မည်',
    targetPrefix: 'ပစ်မှတ်',
    projectsSuffix: 'ပရောဂျက်',
    personalProjects: 'ပရောဂျက်များနှင့် မှတ်တိုင်များ',
    emptyProjects: 'ပရောဂျက် မထည့်ရသေးပါ။',
    createProject: 'ပရောဂျက်ဖန်တီးမည်',
    goalPrefix: 'ရည်မှန်းချက်:',
    duePrefix: 'သတ်မှတ်ရက်',
    milestonesSuffix: 'မှတ်တိုင်',
    editGoalTitle: 'ရည်မှန်းချက် ပြင်ရန်',
    newGoalTitle: 'ရေရှည် ရည်မှန်းချက်အသစ်',
    goalTitle: 'ရည်မှန်းချက် ခေါင်းစဉ်',
    goalPlaceholder: 'ဥပမာ - JLPT N1 အောင်ရန် / ငွေစုရန်',
    category: 'အမျိုးအစား',
    status: 'အခြေအနေ',
    targetDate: 'ပစ်မှတ်ရက်စွဲ',
    progressLabel: 'တိုးတက်မှု',
    descOptional: 'အသေးစိတ် (မထည့်လည်းရ)',
    createGoal: 'ဖန်တီးမည်',
    editProjectTitle: 'ပရောဂျက် ပြင်ရန်',
    newProjectTitle: 'ပရောဂျက်အသစ်',
    projectTitle: 'ပရောဂျက် ခေါင်းစဉ်',
    projectPlaceholder: 'ဥပမာ - Portfolio ဝဘ်ဆိုက် / ဘွဲ့ယူစာတမ်း',
    linkToGoal: 'ရည်မှန်းချက်နှင့် ချိတ်ဆက်ရန် (မထည့်လည်းရ)',
    noLinkedGoal: 'ချိတ်ဆက်ထားခြင်း မရှိပါ',
    autoCalculated: 'မှတ်တိုင်များအလိုက် တိုးတက်မှုကို အလိုအလျောက် တွက်ချက်ပါမည်',
    milestonesLabel: 'မှတ်တိုင်များ',
    addMilestonePlaceholder: 'မှတ်တိုင် ထည့်ရန်...',
    deleteGoalTitle: 'ရည်မှန်းချက် ဖျက်မလား?',
    deleteProjectTitle: 'ပရောဂျက် ဖျက်မလား?',
  },
  analytics: {
    title: 'ကိုယ်ရေး သုံးသပ်ချက်',
    subtitle: 'စက်တွင်းဒေတာများမှ တွက်ချက်ထားသော စွမ်းဆောင်ရည်၊ စာကျက်မှုနှင့် ငွေကြေးအခြေအနေ',
    weekly7d: 'အပတ်စဉ် (၇ ရက်)',
    monthly30d: 'လစဉ် (၃၀ ရက်)',
    studyHours: 'စာလေ့လာချိန်',
    taskCompletion: 'တာဝန်ပြီးစီးမှု',
    habitRate: 'အလေ့အကျင့် နှုန်း',
    goalsProjectsAvg: 'ရည်မှန်းချက် ပျမ်းမျှ',
    dailyStudyHabits: 'နေ့စဉ် စာလေ့လာချိန်နှင့် အလေ့အကျင့်',
    studyHoursSeries: 'စာလေ့လာချိန် (နာရီ)',
    habitsCheckedSeries: 'ပြီးစီးသော အလေ့အကျင့်',
    studyBySubject: 'ဘာသာရပ်အလိုက် စာလေ့လာချိန်',
    emptyStudy: 'ဘာသာရပ်အလိုက် ကြည့်ရန် စာလေ့လာမှု မှတ်တမ်းထည့်ပါ။',
    hoursSeries: 'နာရီ',
    incomeVsExpenses: 'ဝင်ငွေနှင့် အသုံးစရိတ် (လွန်ခဲ့သော ၆ လ)',
    incomeSeries: 'ဝင်ငွေ',
    expensesSeries: 'အသုံးစရိတ်',
    spendingShare: 'အသုံးစရိတ် ခွဲဝေမှု',
    emptyExpenses: 'ယခုလ အသုံးစရိတ် မရှိသေးပါ။',
    goalProgress: 'ရည်မှန်းချက် တိုးတက်မှု',
    emptyGoals: 'ရည်မှန်းချက် မရှိသေးပါ။',
  },
  settings: {
    savedStatus: 'ဆက်တင်များကို စက်တွင်း IndexedDB တွင် သိမ်းဆည်းပြီးပါပြီ။',
    clearedStatus: 'စက်တွင်း မှတ်တမ်းအားလုံးကို ရှင်းလင်းပြီးပါပြီ။',
    exportEncryptedStatus: 'စကားဝှက်ခံထားသော Backup ဖိုင် ထုတ်ယူပြီးပါပြီ။ လုံခြုံစွာ သိမ်းဆည်းပါ။',
    exportPlainStatus: 'JSON Backup ဖိုင် ထုတ်ယူပြီးပါပြီ။ Files / Downloads တွင် သိမ်းဆည်းပါ။',
    restoreReplacedStatus: 'Backup မှ ဒေတာအားလုံးကို အောင်မြင်စွာ ပြန်ထည့်ပြီးပါပြီ။',
    restoreMergedStatus: 'Backup ဒေတာများကို လက်ရှိဒေတာများနှင့် ပေါင်းထည့်ပြီးပါပြီ။',
    languageCardTitle: 'ဘာသာစကား (Language)',
    appLanguageLabel: 'အသုံးပြုမည့် ဘာသာစကား (English / မြန်မာ / 日本語)',
    appLanguageHint: 'App တစ်ခုလုံးရှိ မီနူး၊ ခေါင်းစဉ်နှင့် ခလုတ်စာသားအားလုံး ပြောင်းလဲပါမည်။',
    appearanceCardTitle: 'အသွင်အပြင်',
    themeModeLabel: 'အရောင်စနစ် (Theme)',
    regionalCardTitle: 'ဒေသနှင့် ပုံစံသတ်မှတ်ချက်များ',
    quickPresetsLabel: 'အမြန်ရွေးချယ်မှု (English · Myanmar · Japan)',
    presetEnLabel: 'English (US)',
    presetEnSub: 'New York · $ USD',
    presetMyLabel: 'မြန်မာ (Myanmar)',
    presetMySub: 'Yangon · MMK',
    presetJaLabel: 'ဂျပန် (Japan)',
    presetJaSub: 'Tokyo · ¥ JPY',
    dateFormatLabel: 'ရက်စွဲပုံစံ',
    dateFormatEn: 'English (Dec 8, 2026)',
    dateFormatMy: 'မြန်မာ (08/12/2026)',
    dateFormatJa: 'ဂျပန် (2026年12月8日)',
    firstDayLabel: 'ရက်သတ္တပတ် အစရက်',
    monday: 'တနင်္လာ',
    sunday: 'တနင်္ဂနွေ',
    currencyLabel: 'ငွေကြေးယူနစ်',
    currencyUsd: 'USD ($) — English / US',
    currencyMmk: 'MMK (Ks) — မြန်မာ',
    currencyJpy: 'JPY (¥) — ဂျပန်',
    timezoneLabel: 'အချိန်ဇုန် (Timezone)',
    tzEn: 'America/New_York — English / US (EST/EDT)',
    tzMy: 'Asia/Yangon — မြန်မာ (MMT, UTC+6:30)',
    tzJa: 'Asia/Tokyo — ဂျပန် (JST, UTC+9)',
    previewCalendarDate: 'ပြက္ခဒိန် ရက်စွဲ:',
    previewFinanceFormat: 'ငွေကြေးပုံစံ:',
    holidayCalendarsLabel: 'နိုင်ငံတကာ ပိတ်ရက် ပြက္ခဒိန်များ (ပိတ်ရက်နှင့် အထိမ်းအမှတ်နေ့)',
    holidayCalendarsHint: 'ပြက္ခဒိန်နှင့် ပင်မစာမျက်နှာတွင် ပြသလိုသော နိုင်ငံပိတ်ရက်များကို ရွေးချယ်ပါ (အော့ဖ်လိုင်းသုံးနိုင်သည်)။',
    holidayCountryEn: 'English / US ပိတ်ရက်များ',
    holidayCountryJa: 'ဂျပန် (Japan) ပိတ်ရက်များ',
    holidayCountryMy: 'မြန်မာ (Myanmar) ပိတ်ရက်များ',
    customCategoriesTitle: 'ကိုယ်ပိုင် Categories များ (Custom Categories)',
    customCategoriesDesc:
      'Events, Finance (ဥပမာ - အခွန် Tax), Tasks, Habits နှင့် Goals များအတွက် ကိုယ်ပိုင် Category များကို ထည့်သွင်းစီမံနိုင်ပါသည်။',
    customCategoryAddPlaceholder: 'Category အမည်အသစ်...',
    noCustomCategories: 'ကိုယ်ပိုင် Category မထည့်ရသေးပါ။',
    scopeEvent: 'အစီအစဉ် (Events)',
    scopeTask: 'တာဝန် (Tasks)',
    scopeExpense: 'အသုံးစရိတ် (Expense)',
    scopeIncome: 'ဝင်ငွေ (Income)',
    scopeHabit: 'အလေ့အကျင့် (Habits)',
    scopeGoal: 'ရည်မှန်းချက် (Goals)',
    mobileNavTitle: 'ဖုန်းအောက်ခြေ Tab ဘား (၄ ခု စိတ်ကြိုက်ရွေးရန်)',
    mobileNavDesc:
      'ဖုန်းဖြင့်သုံးသည့်အခါ အောက်ခြေဘားတွင် တိုက်ရိုက်ပေါ်စေလိုသော မီနူး ၄ ခုကို ရွေးချယ်ပါ (ကျန်မီနူးများသည် More ထဲတွင် ရှိနေပါမည်)။',
    mobileNavCustomizeBtn: 'Tab များပြင်မည်',
    mobileNavDoneBtn: 'ပြီးပြီ',
    mobileNavResetBtn: 'မူလအတိုင်း',
    mobileNavSelectedPrefix: 'ရွေးထားသည်:',
    mobileNavSelectExactHint:
      'အောက်ခြေဘားအတွက် မီနူး ၄ ခု ရွေးချယ်ပါ။ ပြောင်းလိုလျှင် ရွေးထားသည်ကို နှိပ်ဖြုတ်ပြီး အသစ်ရွေးနိုင်ပါသည်။',
    storageCardTitle: 'စက်တွင်းသိမ်းဆည်းမှုနှင့် JSON Backup',
    storageDesc:
      'ကိုယ်ရေးကိုယ်တာ မှတ်တမ်းအားလုံးသည် Cloud ပေါ်မတင်ဘဲ ဤစက်ထဲရှိ IndexedDB တွင်သာ ရှိပါသည်။ အချိန်မရွေး Backup ဖိုင်ထုတ်ယူသိမ်းဆည်းနိုင်ပြီး Password ဖြင့်လည်း Lock ချနိုင်ပါသည်။',
    statEvents: 'အစီအစဉ်',
    statTasks: 'တာဝန်',
    statStudyLogs: 'စာကျက်မှတ်တမ်း',
    statHabits: 'အလေ့အကျင့်',
    statTransactions: 'ငွေစာရင်း',
    statRecurring: 'ပုံသေစာရင်း',
    statSavings: 'ငွေစုပန်းတိုင်',
    statJournal: 'မှတ်တမ်း',
    statGoals: 'ရည်မှန်းချက်',
    statProjects: 'ပရောဂျက်',
    statReminders: 'သတိပေးချက်',
    backupTitle: 'Backup နှင့် Restore (.json)',
    backupDesc: 'iPhone Files / စက်တွင်း Folder သို့ သိမ်းဆည်းရန် သို့မဟုတ် ပြန်ထည့်ရန်။',
    importRestore: 'Import / ပြန်ထည့်မည်',
    exportBackup: 'Backup ထုတ်မည်',
    clearAllTitle: 'စက်တွင်းဒေတာအားလုံး ဖျက်မည်',
    clearAllDesc: 'ဤစက်ပေါ်ရှိ အစီအစဉ်၊ တာဝန်၊ ငွေစာရင်းနှင့် မှတ်တမ်းအားလုံးကို အပြီးတိုင် ဖျက်ပါမည်။',
    clearDataBtn: 'ဒေတာဖျက်မည်',
    exportDialogTitle: 'စက်တွင်း Backup ထုတ်ယူရန်',
    exportDialogDesc: 'အစီအစဉ်၊ တာဝန်၊ စာကျက်မှတ်တမ်း၊ ငွေစာရင်း၊ မှတ်တမ်းနှင့် ရည်မှန်းချက်အားလုံးကို JSON ဖိုင်အဖြစ် သိမ်းမည်။',
    encryptionBoxTitle: 'Password ဖြင့် Lock ချခြင်း (AES-256 · မထည့်လည်းရ)',
    encryptionBoxDesc:
      'ရိုးရိုး JSON ဖိုင်အဖြစ် ထုတ်လိုပါက အလွတ်ထားပါ။ Password ထည့်ထားပါက Password မသိဘဲ မည်သူမျှ ဖတ်ရှုနိုင်မည် မဟုတ်ပါ။',
    exportPassLabel: 'လျှို့ဝှက်စကားဝှက် (မထည့်လည်းရ)',
    exportPassPlaceholder: 'ရိုးရိုး JSON အတွက် အလွတ်ထားပါ...',
    exportPassConfirmLabel: 'စကားဝှက် ထပ်မံအတည်ပြုပါ',
    exportPassConfirmPlaceholder: 'စကားဝှက် ထပ်ရိုက်ပါ...',
    exportPassWarning:
      'ဤစကားဝှက်ကို သေချာမှတ်ထားပါ — BiOn သည် စကားဝှက်ကို သိမ်းမထားသောကြောင့် မေ့သွားပါက ပြန်ဖော်၍မရပါ။',
    preparing: 'ပြင်ဆင်နေပါသည်...',
    exportEncryptedBtn: 'Password ခံ Backup ထုတ်မည်',
    exportPlainBtn: 'ရိုးရိုး JSON ထုတ်မည်',
    passMinError: 'စကားဝှက်သည် အနည်းဆုံး စာလုံး ၄ လုံး ရှိရပါမည် (သို့) အလွတ်ထားပါ။',
    passMismatchError: 'စကားဝှက် နှစ်ခု မတူညီပါ။',
    unlockTitle: 'Password ခံ Backup ဖွင့်ရန်',
    restoreTitle: 'Backup ပြန်ထည့်ရန်',
    selectedFilePrefix: 'ရွေးထားသောဖိုင်:',
    unlockDesc: 'ဤ Backup ဖိုင်ကို Lock ချထားပါသည်။ စစ်ဆေးပြီး ပြန်ထည့်ရန် စကားဝှက် ရိုက်ထည့်ပါ။',
    backupPassLabel: 'Backup စကားဝှက်',
    backupPassPlaceholder: 'စကားဝှက် ရိုက်ထည့်ပါ...',
    decrypting: 'ဖွင့်နေပါသည်...',
    unlockPreviewBtn: 'ဖွင့်ပြီး ကြည့်ရှုမည်',
    backupContentsPrefix: 'Backup ပါဝင်မှု (ထုတ်ယူရက်',
    restoreModeLabel: 'ပြန်ထည့်မည့် ပုံစံ',
    restoreReplaceTitle: 'လက်ရှိဒေတာအားလုံး အစားထိုးမည် (အကြံပြု)',
    restoreReplaceDesc: 'လက်ရှိစက်ပေါ်ရှိ ဒေတာများကို ရှင်းပြီး ဤ Backup ဖြင့် အစားထိုးပါမည်။',
    restoreMergeTitle: 'လက်ရှိဒေတာများနှင့် ပေါင်းထည့်မည်',
    restoreMergeDesc: 'လက်ရှိဒေတာများကို ချန်ထားပြီး Backup မှ ဒေတာများကို ထပ်ပေါင်းထည့်ပါမည်။',
    restoring: 'ပြန်ထည့်နေပါသည်...',
    restoreBtn: 'Backup ပြန်ထည့်မည်',
    clearDialogTitle: 'စက်တွင်းဒေတာအားလုံး ဖျက်မလား?',
    clearDialogDesc:
      'ဤစက်ပေါ်ရှိ အစီအစဉ်၊ တာဝန်၊ ငွေစာရင်း၊ စာကျက်မှတ်တမ်း၊ အလေ့အကျင့်၊ မှတ်တမ်းနှင့် ရည်မှန်းချက်အားလုံးကို အပြီးတိုင် ဖျက်ပါမည်။ ဆက်တင်များကိုမူ ချန်ထားပါမည်။',
    deleteEverythingBtn: 'အားလုံးဖျက်မည်',
  },
};

const ja: Translations = {
  common: {
    appName: 'BiOn',
    cancel: 'キャンセル',
    save: '保存',
    saveChanges: '変更を保存',
    delete: '削除',
    edit: '編集',
    add: '追加',
    all: 'すべて',
    close: '閉じる',
    today: '今日',
    optional: '任意',
    loadingWorkspace: 'ローカルワークスペースを開いています...',
    dbInitWarning: 'IndexedDB 初期化の警告:',
    dismissReminder: 'リマインダーを閉じる',
    offlineBanner: 'オフラインモード — ローカルデータ稼働中',
    localWorkspaceBadge: 'ローカル保存 · オフライン対応',
    newItem: '新規作成',
    quickAdd: 'クイック追加',
    allModules: 'すべての機能',
    more: 'その他',
    appearance: '外観',
    dark: 'ダーク',
    light: 'ライト',
    system: 'システム',
    systemDark: 'システム (ダーク)',
    systemLight: 'システム (ライト)',
    expandSidebar: 'サイドバーを開く',
    collapseSidebar: 'サイドバーを閉じる',
    switchThemeToLight: 'ライトテーマに切り替え',
    switchThemeToDark: 'ダークテーマに切り替え',
    allCategories: 'すべてのカテゴリ',
    none: 'なし',
    confirmDelete: '削除を確定',
    keep: '残す',
    pin: '先頭にピン留め',
    unpin: 'ピン留めを解除',
    pinned: 'ピン留め中',
    addCustomCategoryOption: '+ カスタムカテゴリを追加...',
    customCategoryPlaceholder: '例: 税金, 医療費, サークル...',
    addCategoryBtn: '追加',
    deleteCategory: 'カスタムカテゴリを削除',
    savedCustomCategories: '保存済みカスタム',
    tryDemo: 'Try Demo',
    clearDemo: 'Clear Demo',
    tryDemoTitle: 'サンプルデータを読み込んで機能を試す',
    clearDemoTitle: 'サンプルデータを削除する',
  },
  nav: {
    dashboard: { label: 'ダッシュボード', mobileLabel: 'ホーム' },
    calendar: { label: 'カレンダー', mobileLabel: '予定' },
    tasks: { label: 'タスク', mobileLabel: 'タスク' },
    study: { label: '学習トラッカー', mobileLabel: '学習' },
    finance: { label: '家計簿・予算', mobileLabel: '家計簿' },
    habits: { label: '習慣トラッカー', mobileLabel: '習慣' },
    journal: { label: 'ジャーナル', mobileLabel: '日記' },
    goals: { label: '目標・プロジェクト', mobileLabel: '目標' },
    analytics: { label: '分析レポート', mobileLabel: '分析' },
    settings: { label: '設定', mobileLabel: '設定' },
  },
  categories: {
    School: '学校',
    'Part-time Work': 'アルバイト',
    Study: '勉強',
    Personal: '個人',
    'Important Deadline': '重要な締切',
    Errands: '用事',
    Health: '健康',
    Productivity: '生産性',
    Mindfulness: 'マインドフルネス',
    Career: 'キャリア',
    Education: '教育',
    Finance: 'お金',
    Food: '食費',
    Transportation: '交通費',
    Rent: '家賃',
    Shopping: '買い物',
    Entertainment: '娯楽',
    Salary: '給与',
    'Part-time': 'バイト収入',
    Other: 'その他',
  },
  priorities: {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '緊急',
  },
  taskStatuses: {
    today: '今日',
    inbox: 'インボックス',
    upcoming: '今後の予定',
    completed: '完了',
  },
  recurrence: {
    none: '繰り返しなし',
    daily: '毎日',
    weekly: '毎週',
    monthly: '毎月',
  },
  frequencies: {
    daily: '毎日',
    weekdays: '平日',
    weekly: '毎週',
  },
  moods: {
    great: '最高',
    good: '良い',
    neutral: '普通',
    tired: '疲れ',
    stressed: 'ストレス',
  },
  goalStatuses: {
    active: '進行中',
    completed: '達成',
    paused: '一時停止',
  },
  projectStatuses: {
    planning: '計画中',
    active: '進行中',
    on_hold: '保留',
    completed: '完了',
  },
  studyModes: {
    timer: 'ストップウォッチ',
    pomodoro: 'ポモドーロ',
    manual: '手動記録',
  },
  reminders: {
    startsAt: '開始時刻',
    taskDuePrefix: 'タスク期限:',
    dueAt: '期限',
    prioritySuffix: '優先度',
    snooze10m: '10分後に再通知',
    markDone: '完了',
    managerTitle: 'オフライン カスタムリマインダー',
    managerDesc:
      '指定した日時に表示する自分だけのメッセージを作成したり、スマホのカレンダー (.ics) に直接追加したりできます。',
    newReminder: '新規リマインダー',
    editReminder: 'リマインダーを編集',
    reminderTitle: 'タイトル',
    titlePlaceholder: '例: 薬を飲む / 家族に電話',
    customMessage: '通知メッセージ (自由入力)',
    messagePlaceholder: '時間になったときに画面へ表示したいメッセージを入力...',
    date: '日付',
    time: '時刻',
    repeat: '繰り返し',
    soundChime: '通知時にチャイム音を鳴らす',
    saveReminder: 'リマインダーを保存',
    updateReminder: '変更を保存',
    deviceNotifTitle: '端末・ブラウザ通知',
    deviceNotifGranted: '許可済み — BiOn 起動中・オフライン時に通知が表示されます',
    deviceNotifBlocked: 'ブラウザでブロック中 — アプリ内バナーと通知音は動作します',
    deviceNotifPrompt: 'タブ外にも通知を表示するには端末通知を有効にしてください',
    enableAlerts: '通知を許可',
    testAlert: 'テスト通知・音',
    tabActive: '有効',
    tabCompleted: '完了済み',
    tabAll: 'すべて',
    emptyActive: '有効なリマインダーはありません。上のボタンから作成できます。',
    emptyCompleted: '完了済みのリマインダーはありません。',
    addToPhoneCal: '端末カレンダー (.ics)',
    offlineTip:
      'ヒント: ブラウザやアプリを完全に閉じた状態でもスマホ・PCで鳴らしたい場合は、「端末カレンダー (.ics)」から標準カレンダーへオフライン登録できます。',
    pausedTag: '停止中',
    snoozedTag: 'スヌーズ中',
    soundOn: '音あり',
    soundOff: 'サイレント',
    testTitle: 'BiOn オフライン通知',
    testMessage: 'カスタムメッセージと通知音はオフラインで正常に動作しています！',
  },
  pwa: {
    installedStandalone: 'インストール済み (アプリ)',
    installApp: 'アプリをインストール',
    addToHomeScreen: 'ホーム画面に追加',
    installGuide: 'インストール方法',
    dialogTitle: 'BiOn をホーム画面に追加',
    dialogDesc: 'iPhone・iPad・PC にスタンドアロンのオフラインアプリとして追加します。',
    iosStep1Prefix: 'このページを',
    iosStep1Safari: 'Safari',
    iosStep1Mid: 'で開き、ツールバーの',
    iosStep1Share: '共有',
    iosStep1End: 'ボタンをタップします。',
    iosStep2Prefix: '下にスクロールして',
    iosStep2Add: 'ホーム画面に追加',
    iosStep3Prefix: '右上の',
    iosStep3Add: '追加',
    iosStep3End: 'をタップします。ホーム画面のアイコンからオフラインでもいつでも起動できます。',
    desktopLabel: 'PC (Chrome / Edge):',
    desktopText1: 'アドレスバー右上のインストールアイコン、またはブラウザメニュー →',
    desktopText2: 'BiOn をインストール',
    iosLabel: 'iPhone / iPad (Safari):',
    iosNote:
      '注意: iPhone では Safari とホーム画面アプリの保存領域が分かれています。切り替える前に JSON バックアップを書き出してください。',
    gotIt: '了解',
  },
  quickAdd: {
    title: 'クイック追加',
    description: 'ローカルの IndexedDB に直接保存します',
    tabTask: 'タスク',
    tabEvent: '予定',
    tabReminder: 'リマインダー',
    tabTransaction: '収支',
    taskTitle: 'タスク名',
    taskTitlePlaceholder: '例: JLPT N1 語彙の復習 / レポート提出',
    list: 'リスト',
    priority: '優先度',
    category: 'カテゴリ',
    dueDate: '期限日',
    notesOptional: 'メモ (任意)',
    notesPlaceholder: '詳細やチェック内容...',
    saveTask: 'タスクを保存',
    eventTitle: '予定のタイトル',
    eventTitlePlaceholder: '例: セキュリティ講義 / アルバイト',
    recurrence: '繰り返し',
    startDate: '開始日',
    endDate: '終了日',
    allDayEvent: '終日の予定',
    startTime: '開始時刻',
    endTime: '終了時刻',
    saveEvent: '予定を保存',
    type: '種類',
    expense: '支出',
    income: '収入',
    amount: '金額',
    date: '日付',
    txDesc: '内容',
    txDescPlaceholder: '例: 学食ランチ / コンビニ / バイト代',
    saveTransaction: '収支を保存',
  },
  dashboard: {
    addEvent: '予定を追加',
    addTask: 'タスクを追加',
    addReminder: 'リマインダー追加',
    logExpense: '支出を記録',
    taskCompletion: 'タスク完了率',
    ofDone: '完了',
    studyHoursMonth: '今月の学習時間',
    sessionsCount: '回',
    studyGoalSuffix: '/ 30h 目標',
    studySubtitle: '資格・プログラミング・授業を記録',
    habitsToday: '今日の習慣',
    activeCount: '件中',
    monthlyCashflow: '今月の収支',
    inLabel: '収入',
    outLabel: '支出',
    todaysSchedule: '今日のスケジュール',
    openCalendar: 'カレンダーを開く',
    noEventsToday: '今日の予定はありません。',
    scheduleEvent: '予定を追加',
    repeatsPrefix: '繰り返し:',
    allDay: '終日',
    todaysTasks: '今日のタスク',
    manageTasks: 'タスク管理へ',
    noTasksToday: '今日のタスクはすべてクリアです。',
    prioritySuffix: '優先度',
    upcomingEvents7d: '今後7日間の予定',
    viewAll: 'すべて見る',
    noUpcomingEvents: '今後7日間の予定はありません。',
    upcomingDeadlines: '迫っている締切',
    tasksAndExams: 'タスク・試験',
    noDeadlines: '迫っている締切はありません。',
    deadlineKind: '締切',
    taskKindPrefix: 'タスク',
    monthlyFinance: '今月の家計簿',
    openLedger: '家計簿を開く',
    incomeLabel: '収入',
    expensesLabel: '支出',
    noTxThisMonth: '今月の収支はまだ記録されていません。',
    logBtn: '記録',
    holidaysTodayLabel: '今日の祝日・記念日',
    todaysRemindersLabel: '今日のリマインダー',
    manageReminders: 'リマインダー',
  },
  calendar: {
    month: '月',
    week: '週',
    day: '日',
    viewAndFilters: '表示・フィルター',
    showTasks: 'タスク表示',
    reminders: 'リマインダー',
    taskBtn: 'タスク',
    eventBtn: '予定',
    notifUnavailable: 'ブラウザ通知は利用できません（アプリ内通知は動作します）。',
    notifEnabled: 'ローカル通知を有効にしました。',
    notifDenied: '通知が拒否されましたが、アプリ内バナーで通知されます。',
    eventsCount: '件の予定',
    tasksCount: '件のタスク',
    holidaysCount: '件の祝日',
    remindersCount: '件の通知',
    addTask: 'タスク追加',
    addEvent: '予定追加',
    holidaysHeading: '祝日・記念日',
    publicHoliday: '祝日・公休日',
    observance: '記念日・行事',
    holidayCalendarsLabel: '世界の祝日',
    countryShortEn: 'US',
    countryShortJa: 'JP',
    countryShortMy: 'MM',
    countryEn: 'English / 米国',
    countryJa: '日本',
    countryMy: 'ミャンマー',
    eventsHeading: '予定',
    noEventsDay: 'この日の予定はありません。',
    tasksHeading: 'タスク',
    noTasksDay: 'この日のタスクはありません。',
    remindersHeading: 'カスタムリマインダー',
    noRemindersDay: 'この日のリマインダーはありません。',
    exportPhoneIcs: '端末カレンダー (.ics)',
    manageReminders: '管理',
    allDay: '終日',
    openDay: '予定なし',
    dailyAgenda: '1日の予定',
    scheduledEvents: '登録された予定',
    noEventsDate: 'この日の予定はありません。',
    noTasksDate: 'この日が期限のタスクはありません。',
    moreSuffix: '件',
  },
  eventDialog: {
    editTitle: '予定を編集',
    newTitle: '新しい予定',
    description: 'ローカルの IndexedDB に保存されます',
    eventTitle: '予定のタイトル',
    titlePlaceholder: '例: データベース講義 / アルバイト',
    category: 'カテゴリ',
    recurrence: '繰り返し',
    startDate: '開始日',
    endDate: '終了日',
    allDayEvent: '終日の予定',
    noReminder: '通知なし',
    min5: '5分前',
    min15: '15分前',
    min30: '30分前',
    hour1: '1時間前',
    day1: '1日前',
    startTime: '開始時刻',
    endTime: '終了時刻',
    notesOptional: 'メモ (任意)',
    notesPlaceholder: '教室番号、シフト連絡、試験範囲など...',
    reminderMessageLabel: '通知メッセージ (任意)',
    reminderMessagePlaceholder: '例: 学生証とノートを持参する',
    addToPhoneCalendar: '端末カレンダー (.ics)',
    createEvent: '予定を作成',
  },
  taskDialog: {
    editTitle: 'タスクを編集',
    newTitle: '新しいタスク',
    description: '期限日を設定したタスクはカレンダーに自動表示されます',
    taskTitle: 'タスク名',
    titlePlaceholder: '例: 課題提出 / 漢字練習',
    queue: 'ステータス',
    priority: '優先度',
    category: 'カテゴリ',
    linkedEvent: 'カレンダー予定と紐付け',
    noLinkedEvent: '紐付けなし',
    dueDateLabel: '期限日 (カレンダーに表示)',
    dueTimeOptional: '期限時刻 (任意)',
    descOptional: '説明 (任意)',
    descPlaceholder: 'メモや詳細内容...',
    subtasks: 'サブタスク',
    addSubtaskPlaceholder: 'サブタスクを追加...',
    createTask: 'タスクを作成',
  },
  tasks: {
    title: 'タスク管理',
    subtitle: '期限日付きタスクはカレンダー表に自動で同期されます',
    viewCalendar: 'カレンダー表示',
    newTask: '新規タスク',
    tabToday: '今日',
    tabInbox: '受信箱',
    tabUpcoming: '今後',
    tabCompleted: '完了済み',
    tabAll: 'すべて',
    searchPlaceholder: 'タスクを検索...',
    allPriorities: 'すべての優先度',
    sortPriority: '並び替え: 優先度',
    sortDueDate: '並び替え: 期限日',
    sortNewest: '並び替え: 新しい順',
    emptyView: 'この表示にはタスクがありません。',
    addTask: 'タスクを追加',
    prioritySuffix: '優先度',
    duePrefix: '期限',
    overdueTag: '(期限切れ)',
    subtasksSuffix: 'サブタスク',
    linkedEventPrefix: '予定:',
    deleteTitle: 'タスクを削除しますか？',
    deleteDescPrefix: '完全に削除します:',
  },
  study: {
    title: '学習トラッカー',
    subtitle: 'フリップ時計タイマー、ポモドーロ集中、科目別の目標管理',
    addSubject: '科目を追加',
    logManually: '手動で記録',
    stopwatch: 'ストップウォッチ',
    pomodoro: 'ポモドーロ',
    noSubjectsOption: '科目がありません',
    durationLabel: '時間:',
    startTimer: 'タイマー開始',
    resumeTimer: '再開',
    pause: '一時停止',
    endStudy: '学習を終了',
    pomodoroCompleteBtn: 'ポモドーロ完了 — 保存または破棄',
    thisWeek: '今週',
    thisMonth: '今月',
    allTime: '累計',
    subjectsTitle: '学習科目',
    newSubjectLink: '+ 新しい科目',
    emptySubjectsHint: '進捗を記録するために科目を追加するか、下からクイック作成してください:',
    studyHistory: '学習履歴',
    allSubjects: 'すべての科目',
    emptySessions: '学習記録がまだありません。タイマーを開始するか手動で記録してください。',
    deletedSubject: '削除済みの科目',
    minSuffix: '分',
    focusMode: '集中モード',
    endDialogTitle: '学習セッションを終了',
    endDialogDescPrefix: '計測時間:',
    endDialogDescSuffix: '学習履歴に保存しますか？それとも破棄しますか？',
    subject: '科目',
    createSubjectFirst: '先に科目を作成してください',
    minutesToSave: '保存する時間 (分)',
    sessionNotesOptional: '学習メモ (任意)',
    sessionNotesPlaceholder: '進めた範囲、解いた問題など...',
    deleteDiscard: '破棄する',
    keepStudying: '学習を続ける',
    saveSession: '記録を保存',
    needSubjectError: '保存する前に科目を作成または選択してください。',
    savedPrefix: '',
    savedSuffix: '分の学習記録を保存しました。',
    discardedMsg: 'タイマーの記録を破棄しました。',
    editSubjectTitle: '科目を編集',
    newSubjectTitle: '新しい学習科目',
    subjectName: '科目名',
    subjectPlaceholder: '例: JLPT N1 / セキュリティ',
    targetHours: '目標時間 (時間)',
    color: 'カラー',
    createSubject: '科目を作成',
    manualTitle: '学習記録を手動で追加',
    pleaseCreateSubject: '先に科目を作成してください',
    date: '日付',
    durationMinutes: '学習時間 (分)',
    notesOptional: 'メモ (任意)',
    deleteSubjectTitle: '科目を削除しますか？',
    deleteSubjectDescPrefix: '',
    deleteSubjectDescSuffix: 'と関連するすべての学習履歴を完全に削除しますか？',
    deleteSubjectConfirm: '科目と履歴を削除',
  },
  finance: {
    title: '家計簿・予算管理',
    subtitlePrefix: '収入・支出・カテゴリ別月間予算を管理 · 通貨:',
    setBudget: '予算を設定',
    addTransaction: '収支を追加',
    incomeLabel: '収入',
    expensesLabel: '支出',
    netCashflow: '収支バランス',
    trendTitle: '収入 vs 支出 (6ヶ月推移)',
    spendingByCategory: 'カテゴリ別支出',
    noExpensesForMonth: '支出の記録はありません:',
    spentLabel: '支出額',
    transactionsTitle: '取引履歴',
    tabAll: 'すべて',
    tabExpense: '支出',
    tabIncome: '収入',
    searchPlaceholder: '内容を検索...',
    noTxFound: '取引が見つかりません:',
    addFirstTx: '最初の取引を追加',
    monthlyBudgetsTitle: '月間予算と内訳',
    addBudgetLink: '+ 予算',
    noBudgetsYet: '予算や支出の記録はまだありません:',
    setCategoryBudget: 'カテゴリ予算を設定',
    ofWord: '/',
    overBudget: '予算超過',
    nearLimit: '上限間近',
    onTrack: '順調',
    spentNoBudget: '使用済み · 予算未設定',
    editLimit: '編集',
    setLimit: '予算設定',
    editTxTitle: '取引を編集',
    addTxTitle: '取引を追加',
    txDialogDesc: 'ローカルの IndexedDB 台帳に直接保存されます',
    type: '種類',
    amount: '金額',
    category: 'カテゴリ',
    date: '日付',
    description: '内容',
    descPlaceholder: '例: 学食ランチ / アルバイト代',
    budgetDialogTitle: '月間予算',
    budgetDialogDesc: 'カテゴリごとの月間支出上限を設定します',
    expenseCategory: '支出カテゴリ',
    monthlyLimit: '月間上限額',
    saveBudget: '予算を保存',
    deleteTxTitle: '取引を削除しますか？',
    deleteBudgetTitle: 'カテゴリ予算を削除しますか？',
    deleteBudgetConfirm: '予算を削除',
    recurringTitle: '定期的な収入・支出',
    recurringSubtitle: '有効なルールは期日に自動で記帳されます',
    addRecurring: '定期取引を追加',
    noRecurringYet:
      '定期取引はまだ登録されていません。給与・家賃・サブスクなどを一度登録すると自動で家計簿に記録されます。',
    addFirstRecurring: '定期取引を登録',
    editRecurringTitle: '定期取引を編集',
    addRecurringTitle: '新しい定期取引',
    recurringDialogDesc: '指定した周期で自動的に取引履歴へ追加されます。',
    recurringDescPlaceholder: '例: 毎月の給与 / 家賃 / 携帯料金',
    frequencyLabel: '頻度',
    freqDaily: '毎日',
    freqWeekly: '毎週',
    freqMonthly: '毎月',
    freqYearly: '毎年',
    startDateLabel: '開始日',
    nextDuePrefix: '次回:',
    activeStatus: '有効',
    pausedStatus: '一時停止',
    pauseRule: '一時停止',
    resumeRule: '再開',
    autoLoggedLabel: '自動記録',
    enableRecurringLabel: 'スケジュール通りに自動で取引を記録する',
    deleteRecurringTitle: '定期取引のルールを削除しますか？',
    deleteRecurringDesc:
      'これまでに記録された過去の取引履歴は残り、今後の自動登録のみ停止されます。',
    totalSavedLabel: '貯蓄合計',
    savedInMonthPrefix: '今月の純貯蓄',
    savingsGoalsTitle: '貯蓄目標',
    savingHistoryTitle: '貯蓄・引き出し履歴',
    newGoalBtn: '新しい目標',
    addSavingBtn: '貯蓄を記録',
    noSavingsGoalsYet:
      '貯蓄目標がまだありません。緊急予備費、旅行資金、事業資金などの貯蓄枠を作成できます。',
    createFirstGoal: '最初の目標を作成',
    noSavingHistoryYet: '貯蓄の入金・引き出し履歴はまだありません。',
    addFirstSaving: '最初の貯蓄を記録',
    allGoalsOption: 'すべての目標',
    targetPrefix: '目標',
    noTargetLabel: '目標額未設定',
    depositBtn: '+ 貯蓄',
    withdrawBtn: '- 引き出す',
    depositType: '入金',
    withdrawType: '引き出し',
    goalNameLabel: '目標名',
    goalNamePlaceholder: '例: 緊急予備費 / 帰省・旅行資金',
    targetAmountOptional: '目標金額 (任意)',
    initialAmountOptional: '初期貯蓄額 (任意)',
    colorLabel: 'カラー',
    notesOptional: 'メモ (任意)',
    newGoalTitle: '新しい貯蓄目標',
    editGoalTitle: '貯蓄目標を編集',
    deleteGoalTitle: '貯蓄目標を削除しますか？',
    deleteGoalConfirmDesc: 'この目標と関連するすべての貯蓄・引き出し履歴が削除されます。',
    newSavingTitle: '貯蓄を記録',
    editSavingTitle: '貯蓄履歴を編集',
    selectGoalLabel: '貯蓄目標',
    amountLabel: '金額',
    dateLabel: '日付',
    noteOptional: 'メモ (任意)',
    notePlaceholder: '例: 毎月の積立 / ボーナス',
    insufficientBalance: '引き出し額がこの目標の現在残高を超えています。',
    cannotReduceDepositBalance:
      'すでに出金された履歴があるため、この入金額を減額または削除できません。',
    deleteEntryTitle: '貯蓄履歴を削除しますか？',
    deleteEntryConfirm: '削除すると貯蓄目標の残高が再計算されます。',
  },
  habits: {
    title: '習慣トラッカー',
    subtitle: '毎日のチェックイン、連続記録 (ストリーク)、継続率の管理',
    newHabit: '新しい習慣',
    today: '今日',
    consistency7d: '7日間の達成率',
    consistency30d: '30日間の達成率',
    checkInTitle: 'デイリーチェック (過去7日間)',
    emptyState: '習慣がまだ登録されていません。毎日のルーティンを追加しましょう。',
    createFirstHabit: '最初の習慣を作成',
    colHabit: '習慣',
    colStreak: '連続記録',
    colActions: '操作',
    dayUnit: '日',
    bestPrefix: '最高',
    editHabit: '習慣を編集',
    habitName: '習慣名',
    habitPlaceholder: '例: 毎日20ページ読書 / 日本語30分',
    category: 'カテゴリ',
    frequency: '頻度',
    color: 'カラー',
    createHabit: '習慣を作成',
    deleteTitle: '習慣を削除しますか？',
  },
  journal: {
    title: 'パーソナルジャーナル',
    subtitle: '日々の記録や振り返りをこの端末内にプライベート保存します',
    newEntry: '新規作成',
    updateEntry: '更新を保存',
    saveEntry: '保存する',
    savedEntries: '保存済みの記事',
    clearDate: '日付をクリア',
    searchPlaceholder: 'ジャーナルを検索...',
    emptyAll: '記事がまだありません。右側から書き始めましょう。',
    emptyFiltered: '検索条件に一致する記事がありません。',
    charsSuffix: '文字',
    titlePlaceholder: 'タイトル (空欄の場合は今日の日付が使われます)...',
    moodPrefix: '気分:',
    wordsSuffix: '語',
    savedLocally: 'ローカル保存済み',
    unsaved: '未保存',
    bodyPlaceholder: '日々の出来事、学習メモ、アイデアなどを自由に記録しましょう...',
    hidePrompts: '振り返り質問を隠す',
    showPrompts: '振り返り質問を表示',
    learnedLabel: '今日学んだこと',
    learnedPlaceholder: '気づき、学んだ知識、発見...',
    improveLabel: '改善したいこと',
    improvePlaceholder: '明日に向けた調整や改善点...',
    deleteEntry: '記事を削除',
    shortcutTip: 'ヒント: Ctrl/Cmd + S でいつでも保存できます',
    clearNew: 'クリア / 新規',
    saveChanges: '変更を保存',
    deleteDialogTitle: 'ジャーナル記事を削除しますか？',
    deleteDialogDesc: 'この端末の IndexedDB から完全に削除されます。',
    unsavedTitle: '未保存の変更があります',
    unsavedDesc: '現在の記事に未保存の編集があります。切り替える前に保存しますか？',
    keepEditing: '編集を続ける',
    discardChanges: '破棄する',
    saveContinue: '保存して進む',
  },
  goals: {
    title: '目標・プロジェクト',
    subtitle: '長期目標、個人プロジェクト、マイルストーンの進捗管理',
    newGoal: '新しい目標',
    newProject: '新しいプロジェクト',
    longTermGoals: '長期目標',
    emptyGoals: '目標がまだ設定されていません。',
    addGoal: '目標を追加',
    targetPrefix: '目標日',
    projectsSuffix: '件のプロジェクト',
    personalProjects: 'プロジェクト・マイルストーン',
    emptyProjects: 'プロジェクトがまだありません。',
    createProject: 'プロジェクトを作成',
    goalPrefix: '目標:',
    duePrefix: '期限',
    milestonesSuffix: 'マイルストーン',
    editGoalTitle: '目標を編集',
    newGoalTitle: '新しい長期目標',
    goalTitle: '目標タイトル',
    goalPlaceholder: '例: JLPT N1 合格 / 50万円貯金',
    category: 'カテゴリ',
    status: 'ステータス',
    targetDate: '目標日',
    progressLabel: '進捗',
    descOptional: '説明 (任意)',
    createGoal: '目標を作成',
    editProjectTitle: 'プロジェクトを編集',
    newProjectTitle: '新しいプロジェクト',
    projectTitle: 'プロジェクト名',
    projectPlaceholder: '例: ポートフォリオサイト / 卒業研究',
    linkToGoal: '目標と紐付け (任意)',
    noLinkedGoal: '紐付けなし',
    autoCalculated: 'マイルストーンから進捗が自動計算されます',
    milestonesLabel: 'マイルストーン',
    addMilestonePlaceholder: 'マイルストーンを追加...',
    deleteGoalTitle: '目標を削除しますか？',
    deleteProjectTitle: 'プロジェクトを削除しますか？',
  },
  analytics: {
    title: 'パーソナル分析',
    subtitle: 'ローカル記録から自動集計された学習・タスク・習慣・家計のインサイト',
    weekly7d: '週間 (7日)',
    monthly30d: '月間 (30日)',
    studyHours: '学習時間',
    taskCompletion: 'タスク完了率',
    habitRate: '習慣達成率',
    goalsProjectsAvg: '目標・案件の平均進捗',
    dailyStudyHabits: '日別の学習時間と習慣達成数',
    studyHoursSeries: '学習時間',
    habitsCheckedSeries: '習慣達成数',
    studyBySubject: '科目別の学習時間',
    emptyStudy: '学習記録を追加するとグラフが表示されます。',
    hoursSeries: '時間',
    incomeVsExpenses: '収入 vs 支出 (直近6ヶ月)',
    incomeSeries: '収入',
    expensesSeries: '支出',
    spendingShare: '支出の内訳',
    emptyExpenses: '今月の支出はありません。',
    goalProgress: '目標の進捗',
    emptyGoals: '目標がまだ登録されていません。',
  },
  settings: {
    savedStatus: '設定をローカルの IndexedDB に保存しました。',
    clearedStatus: 'すべてのローカルデータを消去しました。',
    exportEncryptedStatus: '暗号化バックアップを書き出しました。安全なフォルダに保存してください。',
    exportPlainStatus: 'JSON バックアップを書き出しました。ファイル / ダウンロードに保存してください。',
    restoreReplacedStatus: 'バックアップを復元しました (すべてのデータを置き換えました)。',
    restoreMergedStatus: 'バックアップを現在のワークスペースに統合しました。',
    languageCardTitle: '言語設定 (Language)',
    appLanguageLabel: '表示言語 (English / ミャンマー語 / 日本語)',
    appLanguageHint: 'アプリ内のメニュー・見出し・ボタンすべてが選択した言語で表示されます。',
    appearanceCardTitle: '外観',
    themeModeLabel: 'テーマモード',
    regionalCardTitle: '地域・表示形式の設定',
    quickPresetsLabel: 'クイックプリセット (English · Myanmar · Japan)',
    presetEnLabel: 'English (US)',
    presetEnSub: 'New York · $ USD',
    presetMyLabel: 'ミャンマー (Myanmar)',
    presetMySub: 'Yangon · MMK',
    presetJaLabel: '日本 (Japan)',
    presetJaSub: 'Tokyo · ¥ JPY',
    dateFormatLabel: '日付フォーマット',
    dateFormatEn: 'English (Dec 8, 2026)',
    dateFormatMy: 'Myanmar (08/12/2026)',
    dateFormatJa: '日本語 (2026年12月8日)',
    firstDayLabel: '週の開始曜日',
    monday: '月曜日',
    sunday: '日曜日',
    currencyLabel: '通貨単位',
    currencyUsd: 'USD ($) — English / US',
    currencyMmk: 'MMK (Ks) — ミャンマー',
    currencyJpy: 'JPY (¥) — 日本',
    timezoneLabel: 'タイムゾーン',
    tzEn: 'America/New_York — English / US (EST/EDT)',
    tzMy: 'Asia/Yangon — ミャンマー (MMT, UTC+6:30)',
    tzJa: 'Asia/Tokyo — 日本 (JST, UTC+9)',
    previewCalendarDate: 'カレンダー表示:',
    previewFinanceFormat: '金額表示:',
    holidayCalendarsLabel: '祝日カレンダー表示 (英語圏・日本・ミャンマー)',
    holidayCalendarsHint: 'カレンダーとダッシュボードに表示する国・地域の祝日や行事を選択します（オフライン対応）。',
    holidayCountryEn: 'English / 米国 (US) の祝日',
    holidayCountryJa: '日本 (Japan) の祝日',
    holidayCountryMy: 'ミャンマー (Myanmar) の祝日',
    customCategoriesTitle: 'カスタムカテゴリ',
    customCategoriesDesc:
      '予定・収支（税金・医療費など）・タスク・習慣・目標に独自のカテゴリを追加・管理できます。',
    customCategoryAddPlaceholder: '新しいカテゴリ名...',
    noCustomCategories: 'カスタムカテゴリはまだありません。',
    scopeEvent: '予定',
    scopeTask: 'タスク',
    scopeExpense: '支出',
    scopeIncome: '収入',
    scopeHabit: '習慣',
    scopeGoal: '目標',
    mobileNavTitle: 'モバイル下部タブバー (4つまで固定)',
    mobileNavDesc:
      'モバイル画面の下部バーに直接表示する4つの機能を選べます。それ以外は「その他」に入ります。',
    mobileNavCustomizeBtn: 'タブを変更',
    mobileNavDoneBtn: '完了',
    mobileNavResetBtn: '初期設定に戻す',
    mobileNavSelectedPrefix: '選択中:',
    mobileNavSelectExactHint:
      '4つのタブを選択してください。選択済みのタブをタップして外し、別のタブを選べます。',
    storageCardTitle: 'ローカル保存と JSON バックアップ',
    storageDesc:
      'すべての個人データはお使いのブラウザ内の IndexedDB にのみ保存され、クラウドには送信されません。いつでもファイルに書き出せ、パスワードによる暗号化も可能です。',
    statEvents: '予定',
    statTasks: 'タスク',
    statStudyLogs: '学習記録',
    statHabits: '習慣',
    statTransactions: '収支',
    statRecurring: '定期取引',
    statSavings: '貯蓄目標',
    statJournal: '日記',
    statGoals: '目標',
    statProjects: '案件',
    statReminders: 'リマインダー',
    backupTitle: 'バックアップと復元 (.json)',
    backupDesc: '端末のファイルフォルダに保存、または以前のバックアップから復元します。',
    importRestore: '読み込み / 復元',
    exportBackup: 'バックアップ書き出し',
    clearAllTitle: 'すべてのローカルデータを消去',
    clearAllDesc: 'この端末上の予定・タスク・収支・学習・日記などの記録を完全に削除します。',
    clearDataBtn: 'データ消去',
    exportDialogTitle: 'ローカルバックアップを書き出す',
    exportDialogDesc: 'すべての予定・タスク・学習・習慣・家計簿・日記・目標を JSON ファイルとして保存します。',
    encryptionBoxTitle: 'パスワード暗号化 (AES-256 · 任意)',
    encryptionBoxDesc:
      '通常の読み取り可能な JSON として保存する場合は空欄のままにしてください。パスワードを設定すると、パスワードなしでは中身を読めなくなります。',
    exportPassLabel: '暗号化パスワード (任意)',
    exportPassPlaceholder: '通常 JSON の場合は空欄...',
    exportPassConfirmLabel: '暗号化パスワード (確認)',
    exportPassConfirmPlaceholder: 'パスワードを再入力...',
    exportPassWarning:
      'パスワードを忘れないよう保管してください — BiOn はパスワードを保存しないため復元できません。',
    preparing: '準備中...',
    exportEncryptedBtn: '暗号化バックアップを書き出す',
    exportPlainBtn: '通常 JSON を書き出す',
    passMinError: 'パスワードは4文字以上にしてください (通常 JSON の場合は空欄)。',
    passMismatchError: 'パスワードが一致しません。',
    unlockTitle: '暗号化バックアップを解除',
    restoreTitle: 'バックアップを復元',
    selectedFilePrefix: '選択ファイル:',
    unlockDesc: 'このバックアップは暗号化されています。内容を確認・復元するにはパスワードを入力してください。',
    backupPassLabel: 'バックアップパスワード',
    backupPassPlaceholder: 'パスワードを入力...',
    decrypting: '復号中...',
    unlockPreviewBtn: '解除してプレビュー',
    backupContentsPrefix: 'バックアップ内容 (書き出し日',
    restoreModeLabel: '復元モード',
    restoreReplaceTitle: '現在のデータをすべて置き換える (推奨)',
    restoreReplaceDesc: '端末内の現在の記録を消去し、このバックアップから復元します。',
    restoreMergeTitle: '既存のデータに統合する',
    restoreMergeDesc: '既存データを残したまま、バックアップのデータを追加・更新します。',
    restoring: '復元中...',
    restoreBtn: 'バックアップを復元',
    clearDialogTitle: 'すべてのローカルデータを消去しますか？',
    clearDialogDesc:
      'この端末内の予定・タスク・収支・学習履歴・習慣・日記・目標・プロジェクトがすべて完全に削除されます。設定は保持されます。',
    deleteEverythingBtn: 'すべて削除する',
  },
};

const DICTIONARIES: Record<AppLanguage, Translations> = { en, my, ja };

export function getTranslations(language: AppLanguage = 'en'): Translations {
  return DICTIONARIES[language] ?? DICTIONARIES.en;
}

export function translateCategory(language: AppLanguage, category: string): string {
  const t = getTranslations(language);
  return (t.categories as Record<string, string>)[category] ?? category;
}
