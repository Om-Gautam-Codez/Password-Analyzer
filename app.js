// ============================================================
//  PASSGUARD v2.0 — Full Analysis Engine + Auth + Premium Features
// ============================================================

// -------- DOM refs (existing + new) --------
const passwordInput = document.getElementById('passwordInput');
const toggleVisibilityBtn = document.getElementById('toggleVisibility');
const visibilityIcon = document.getElementById('visibilityIcon');
const clearInputBtn = document.getElementById('clearInput');
const copyInputBtn = document.getElementById('copyInput');
const charCount = document.getElementById('charCount');
const uniqueCount = document.getElementById('uniqueCount');
const strengthLabel = document.getElementById('strengthLabel');
const strengthScore = document.getElementById('strengthScore');
const meterFill = document.getElementById('meterFill');
const strengthSummary = document.getElementById('strengthSummary');
const crackTimeEl = document.getElementById('crackTime');
const passwordTypeEl = document.getElementById('passwordType');
const entropyValueEl = document.getElementById('entropyValue');
const analysisGrid = document.getElementById('analysisGrid');
const suggestionsList = document.getElementById('suggestionsList');
const explanationContent = document.getElementById('explanationContent');
const generateBtn = document.getElementById('generateBtn');
const generatePassphraseBtn = document.getElementById('generatePassphraseBtn');
const themeToggle = document.getElementById('themeToggle');
const helpBtn = document.getElementById('helpBtn');
const helpModal = document.getElementById('helpModal');
const closeHelp = document.getElementById('closeHelp');
const generatorOverlay = document.getElementById('generatorOverlay');
const closeGenerator = document.getElementById('closeGenerator');
const generatedPassword = document.getElementById('generatedPassword');
const copyGenerated = document.getElementById('copyGenerated');
const regenerateBtn = document.getElementById('regenerateBtn');
const genLength = document.getElementById('genLength');
const genLengthDisplay = document.getElementById('genLengthDisplay');
const genUpper = document.getElementById('genUpper');
const genLower = document.getElementById('genLower');
const genNumbers = document.getElementById('genNumbers');
const genSymbols = document.getElementById('genSymbols');
const genSpaces = document.getElementById('genSpaces');
const genExcludeSimilar = document.getElementById('genExcludeSimilar');
const genExcludeAmbiguous = document.getElementById('genExcludeAmbiguous');
const generateFromPanel = document.getElementById('generateFromPanel');
const toast = document.getElementById('toast');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyList = document.getElementById('historyList');

// New DOM refs for auth & premium features
const authOverlay = document.getElementById('authOverlay');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const loginName = document.getElementById('loginName');        // changed from loginEmail
const loginPassword = document.getElementById('loginPassword');
const loginBtn = document.getElementById('loginBtn');
const signupName = document.getElementById('signupName');
const signupEmail = document.getElementById('signupEmail');
const signupPhone = document.getElementById('signupPhone');   // new
const signupPassword = document.getElementById('signupPassword');
const signupBtn = document.getElementById('signupBtn');
const showSignup = document.getElementById('showSignup');
const showLogin = document.getElementById('showLogin');
const authError = document.getElementById('authError');
const signupError = document.getElementById('signupError');
const profileBtn = document.getElementById('profileBtn');
const profileDropdown = document.getElementById('profileDropdown');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const logoutBtn = document.getElementById('logoutBtn');
const signoutBtn = document.getElementById('signoutBtn');
const appContent = document.getElementById('appContent');
const ringFill = document.getElementById('ringFill');
const ringLabel = document.getElementById('ringLabel');
const ringScore = document.getElementById('ringScore');
const statLength = document.getElementById('statLength');
const statUpper = document.getElementById('statUpper');
const statLower = document.getElementById('statLower');
const statDigits = document.getElementById('statDigits');
const statSymbols = document.getElementById('statSymbols');
const statSpaces = document.getElementById('statSpaces');
const statUnique = document.getElementById('statUnique');
const statEntropy = document.getElementById('statEntropy');
const guessabilityEl = document.getElementById('guessability');
const patternRiskEl = document.getElementById('patternRisk');
const tipContent = document.getElementById('tipContent');
const compareBtn = document.getElementById('compareBtn');
const compareOverlay = document.getElementById('compareOverlay');
const closeCompare = document.getElementById('closeCompare');
const compareA = document.getElementById('compareA');
const compareB = document.getElementById('compareB');
const compareRun = document.getElementById('compareRun');
const compareResults = document.getElementById('compareResults');
const genMode = document.getElementById('genMode');
const attackContent = document.getElementById('attackContent');   // new

// -------- State --------
let currentScore = 0;
let currentStrength = '—';
let lastAnalysis = null;
let history = [];
let currentUser = null;
let darkMode = false;
let analysisTimeout = null;
const tips = [
    "Use long passphrases with random words for better security.",
    "Avoid dictionary words, personal info, and keyboard patterns.",
    "Mix uppercase, lowercase, numbers, and symbols.",
    "Longer passwords are exponentially harder to crack.",
    "Enable 2FA whenever possible for an extra layer of security.",
    "Never reuse passwords across different accounts.",
    "Use a password manager to generate and store strong passwords."
];
let tipIndex = 0;

// -------- Helpers --------
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function copyText(text) {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
        showToast('Copied to clipboard!');
    }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Copied!');
    });
}

// -------- Auth Functions --------
function loadUsers() {
    try { return JSON.parse(localStorage.getItem('passguard-users')) || {}; } catch { return {}; }
}
function saveUsers(users) { localStorage.setItem('passguard-users', JSON.stringify(users)); }
function loadSession() {
    try { return JSON.parse(sessionStorage.getItem('passguard-session')); } catch { return null; }
}
function saveSession(user) { sessionStorage.setItem('passguard-session', JSON.stringify(user)); }
function clearSession() { sessionStorage.removeItem('passguard-session'); }

function initAuth() {
    const saved = loadSession();
    if (saved) {
        currentUser = saved;
        authOverlay.classList.add('hidden');
        appContent.style.display = 'block';
        updateProfileUI();
        loadHistory();
        renderHistory();
        analyze();
        startTipRotation();
    } else {
        authOverlay.classList.remove('hidden');
        appContent.style.display = 'none';
        showLoginForm();
    }
}

function showLoginForm() {
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    authError.textContent = '';
    signupError.textContent = '';
}
function showSignupForm() {
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
    authError.textContent = '';
    signupError.textContent = '';
}
showSignup.addEventListener('click', (e) => { e.preventDefault(); showSignupForm(); });
showLogin.addEventListener('click', (e) => { e.preventDefault(); showLoginForm(); });

// -------- Login by Name --------
loginBtn.addEventListener('click', () => {
    const name = loginName.value.trim();
    const password = loginPassword.value.trim();
    if (!name || !password) { authError.textContent = 'Please fill in all fields.'; return; }
    const users = loadUsers();
    // Find user by name (case-insensitive)
    const userKey = Object.keys(users).find(key => users[key].name.toLowerCase() === name.toLowerCase());
    if (!userKey || users[userKey].password !== password) {
        authError.textContent = 'Invalid name or password.';
        return;
    }
    currentUser = users[userKey];
    saveSession(currentUser);
    authOverlay.classList.add('hidden');
    appContent.style.display = 'block';
    updateProfileUI();
    loadHistory();
    renderHistory();
    analyze();
    startTipRotation();
    showToast(`Welcome back, ${currentUser.name}!`);
});

// -------- Signup with phone --------
signupBtn.addEventListener('click', () => {
    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const phone = signupPhone.value.trim();
    const password = signupPassword.value.trim();
    if (!name || !email || !phone || !password) { signupError.textContent = 'All fields are required.'; return; }
    if (password.length < 8) { signupError.textContent = 'Password must be at least 8 characters.'; return; }
    if (!/^\d{10}$/.test(phone)) { signupError.textContent = 'Phone must be exactly 10 digits.'; return; }
    const users = loadUsers();
    if (Object.values(users).some(u => u.email === email)) { signupError.textContent = 'An account with this email already exists.'; return; }
    if (Object.values(users).some(u => u.phone === phone)) { signupError.textContent = 'An account with this phone already exists.'; return; }
    const newUser = { name, email, phone, password };
    // use email as key for uniqueness
    users[email] = newUser;
    saveUsers(users);
    // Auto-login
    currentUser = newUser;
    saveSession(currentUser);
    authOverlay.classList.add('hidden');
    appContent.style.display = 'block';
    updateProfileUI();
    loadHistory();
    renderHistory();
    analyze();
    startTipRotation();
    showToast(`Account created! Welcome, ${name}!`);
});

// -------- Logout with confirmation --------
logoutBtn.addEventListener('click', () => {
    if (confirm('Do You Really Want To Logout ?')) {
        clearSession();
        currentUser = null;
        appContent.style.display = 'none';
        authOverlay.classList.remove('hidden');
        showLoginForm();
        showToast('Logged out successfully.');
        profileDropdown.classList.remove('open');
    }
});

// -------- Signout (delete account) --------
signoutBtn.addEventListener('click', () => {
    if (!currentUser) return;
    if (confirm('It will DELETE account Think Twice !')) {
        if (confirm('Are you sure? This action is irreversible.')) {
            const users = loadUsers();
            delete users[currentUser.email];
            saveUsers(users);
            clearSession();
            currentUser = null;
            appContent.style.display = 'none';
            authOverlay.classList.remove('hidden');
            showLoginForm();
            showToast('Account deleted permanently.');
            profileDropdown.classList.remove('open');
        }
    }
});

function updateProfileUI() {
    if (currentUser) {
        profileName.textContent = currentUser.name;
        profileEmail.textContent = currentUser.email;
        document.getElementById('avatarIcon').textContent = currentUser.name.charAt(0).toUpperCase();
    }
}

profileBtn.addEventListener('click', () => {
    profileDropdown.classList.toggle('open');
});
document.addEventListener('click', (e) => {
    if (!e.target.closest('.profile-menu')) profileDropdown.classList.remove('open');
});

// -------- History (per user) --------
function loadHistory() {
    if (!currentUser) return;
    try {
        const stored = localStorage.getItem(`passguard-history-${currentUser.email}`);
        if (stored) history = JSON.parse(stored);
        else history = [];
    } catch { history = []; }
}
function saveHistory() {
    if (!currentUser) return;
    try {
        localStorage.setItem(`passguard-history-${currentUser.email}`, JSON.stringify(history));
    } catch {}
}
function addToHistory(pwd, score, level) {
    if (!currentUser) return;
    history = history.filter(h => h.password !== pwd);
    history.unshift({ password: pwd, score: Math.round(score), level, timestamp: Date.now() });
    if (history.length > 20) history.pop();
    saveHistory();
    renderHistory();
}
function renderHistory() {
    if (!history.length) {
        historyList.innerHTML = `<div class="history-placeholder"><p>No passwords analyzed yet</p></div>`;
        return;
    }
    historyList.innerHTML = '';
    history.forEach(h => {
        const div = document.createElement('div');
        div.className = 'history-item';
        const levelClass = h.level.toLowerCase().replace(' ', '-');
        div.innerHTML = `
            <span class="h-pass">${h.password}</span>
            <span class="h-score ${levelClass}">${h.score}/100</span>
        `;
        div.addEventListener('click', () => {
            passwordInput.value = h.password;
            analyze();
        });
        historyList.appendChild(div);
    });
}
clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Clear history for this session?')) {
        history = [];
        saveHistory();
        renderHistory();
        showToast('History cleared.');
    }
});

// -------- Theme --------
themeToggle.addEventListener('click', () => {
    darkMode = !darkMode;
    document.getElementById('app').className = darkMode ? 'dark' : 'light';
    themeToggle.querySelector('.theme-icon').textContent = darkMode ? '☀️' : '🌙';
    localStorage.setItem('passguard-theme', darkMode ? 'dark' : 'light');
});
if (localStorage.getItem('passguard-theme') === 'dark') {
    darkMode = true;
    document.getElementById('app').className = 'dark';
    themeToggle.querySelector('.theme-icon').textContent = '☀️';
}

// -------- Input handlers (existing) --------
passwordInput.addEventListener('input', () => {
    clearTimeout(analysisTimeout);
    analysisTimeout = setTimeout(analyze, 200);
});
passwordInput.addEventListener('paste', () => setTimeout(analyze, 250));

toggleVisibilityBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    visibilityIcon.textContent = isPassword ? '🙈' : '👁️';
});

clearInputBtn.addEventListener('click', () => {
    passwordInput.value = '';
    analyze();
    passwordInput.focus();
});

copyInputBtn.addEventListener('click', () => {
    copyText(passwordInput.value);
});

// -------- Analysis Engine (extended) --------
function analyze() {
    const pwd = passwordInput.value || '';
    charCount.textContent = `${pwd.length} characters`;
    const unique = new Set(pwd).size;
    uniqueCount.textContent = `${unique} unique`;

    // Update live stats
    const upper = (pwd.match(/[A-Z]/g) || []).length;
    const lower = (pwd.match(/[a-z]/g) || []).length;
    const digits = (pwd.match(/[0-9]/g) || []).length;
    const symbols = (pwd.match(/[^a-zA-Z0-9\s]/g) || []).length;
    const spaces = (pwd.match(/\s/g) || []).length;
    statLength.textContent = pwd.length;
    statUpper.textContent = upper;
    statLower.textContent = lower;
    statDigits.textContent = digits;
    statSymbols.textContent = symbols;
    statSpaces.textContent = spaces;
    statUnique.textContent = unique;

    if (!pwd) {
        resetUI();
        return;
    }

    const result = runFullAnalysis(pwd);
    lastAnalysis = result;
    renderResults(result);
    // Update ring and entropy stat
    updateRing(result.score, result.level);
    statEntropy.textContent = result.entropyDisplay || '—';
    guessabilityEl.textContent = result.guessability || '—';
    patternRiskEl.textContent = result.patternRisk || '—';
    // NEW: Attack Report
    const attackReport = generateAttackReport(pwd, result);
    renderAttackReport(attackReport);
    if (currentUser) addToHistory(pwd, result.score, result.level);
}

function resetUI() {
    strengthLabel.textContent = '—';
    strengthScore.textContent = '—';
    meterFill.style.width = '0%';
    strengthSummary.textContent = 'Enter a password to begin analysis.';
    crackTimeEl.textContent = '—';
    passwordTypeEl.textContent = '—';
    entropyValueEl.textContent = '—';
    guessabilityEl.textContent = '—';
    patternRiskEl.textContent = '—';
    analysisGrid.innerHTML = `<div class="analysis-placeholder"><span>🔍</span><p>Analysis will appear here</p></div>`;
    suggestionsList.innerHTML = `<div class="suggestions-placeholder"><p>Suggestions will appear once you enter a password</p></div>`;
    explanationContent.innerHTML = `<div class="explanation-placeholder"><p>Enter a password to see a detailed explanation</p></div>`;
    // Reset ring
    ringFill.style.strokeDashoffset = '339.292';
    ringLabel.textContent = '—';
    ringScore.textContent = '—';
    statEntropy.textContent = '—';
    // Reset Attack Report
    attackContent.innerHTML = `<div class="attack-placeholder"><p>Enter a password to see attack resistance details.</p></div>`;
}

// -------- Full Analysis (extended with more output fields) --------
function runFullAnalysis(pwd) {
    const len = pwd.length;
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSymbol = /[^a-zA-Z0-9\s]/.test(pwd);
    const hasSpace = /\s/.test(pwd);
    const hasUnicode = /[^\x00-\x7F]/.test(pwd);
    const uniqueChars = new Set(pwd).size;
    const uniqueRatio = len > 0 ? uniqueChars / len : 0;

    // ---- Length score (0-25) ----
    let lengthScore = 0;
    if (len >= 21) lengthScore = 25;
    else if (len >= 16) lengthScore = 22;
    else if (len >= 12) lengthScore = 18;
    else if (len >= 8) lengthScore = 12;
    else if (len >= 6) lengthScore = 6;
    else if (len >= 1) lengthScore = 2;

    // ---- Diversity score (0-20) ----
    let diversityCount = 0;
    if (hasLower) diversityCount++;
    if (hasUpper) diversityCount++;
    if (hasNumber) diversityCount++;
    if (hasSymbol) diversityCount++;
    if (hasSpace) diversityCount++;
    if (hasUnicode) diversityCount++;
    let diversityScore = Math.min(20, diversityCount * 3 + (hasUnicode ? 2 : 0));

    // ---- Uniqueness score (0-15) ----
    let uniquenessScore = Math.min(15, Math.round(uniqueRatio * 20));

    // ---- Pattern penalties (0-30) ----
    let patternPenalty = 0;
    const seqPatterns = /(012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i;
    if (seqPatterns.test(pwd)) patternPenalty += 10;
    const kbPatterns = /(qwerty|asdf|zxcv|qwert|asdfg|zxcvb|qwertyuiop|asdfghjkl|zxcvbnm)/i;
    if (kbPatterns.test(pwd)) patternPenalty += 12;
    if (/(.)\1{2,}/.test(pwd)) patternPenalty += 8;
    if (/(.{2,})\1/.test(pwd)) patternPenalty += 6;

    // ---- Dictionary / common (0-25) ----
    let dictPenalty = 0;
    const commonWords = ['password', '123456', 'qwerty', 'admin', 'welcome', 'letmein', 'monkey', 'dragon', 'master', 'sunshine', 'iloveyou', 'princess', 'rockyou', 'abc123', '123abc'];
    const lowerPwd = pwd.toLowerCase();
    for (const word of commonWords) {
        if (lowerPwd.includes(word)) {
            dictPenalty += 8;
            break;
        }
    }
    const leetMap = { '4': 'a', '3': 'e', '1': 'i', '0': 'o', '5': 's', '7': 't' };
    let leetAttempt = lowerPwd;
    for (const [k, v] of Object.entries(leetMap)) {
        leetAttempt = leetAttempt.replaceAll(k, v);
    }
    for (const word of commonWords) {
        if (leetAttempt.includes(word)) {
            dictPenalty += 6;
            break;
        }
    }

    // ---- Personal info (0-15) ----
    let personalPenalty = 0;
    const yearPattern = /\b(19[0-9]{2}|20[0-9]{2})\b/;
    if (yearPattern.test(pwd)) personalPenalty += 8;
    const datePattern = /\b(0[1-9]|1[0-2])[\/\-](0[1-9]|[12][0-9]|3[01])[\/\-](19|20)\d{2}\b/;
    if (datePattern.test(pwd)) personalPenalty += 10;
    if (/^[A-Z][a-z]{2,7}/.test(pwd)) personalPenalty += 6;

    // ---- Blocklist (0-20) ----
    let blocklistPenalty = 0;
    const blocklist = ['123456', 'password', '123456789', '12345', '12345678', 'qwerty', 'abc123', 'password1', '123123', 'admin', 'letmein', 'welcome', 'monkey', 'dragon', 'master', 'sunshine'];
    if (blocklist.includes(lowerPwd)) blocklistPenalty = 20;
    else if (blocklist.some(w => lowerPwd.includes(w))) blocklistPenalty = 12;

    // ---- Passphrase bonus (0-15) ----
    let passphraseBonus = 0;
    const words = pwd.split(/[^a-zA-Z]/).filter(w => w.length > 2);
    if (words.length >= 3 && len >= 16) {
        passphraseBonus = Math.min(15, words.length * 3);
    }

    // ---- Entropy estimate ----
    let pool = 0;
    if (hasLower) pool += 26;
    if (hasUpper) pool += 26;
    if (hasNumber) pool += 10;
    if (hasSymbol) pool += 32;
    if (hasSpace) pool += 1;
    if (hasUnicode) pool += 1000;
    const entropy = pool > 0 ? len * Math.log2(pool) : 0;
    const entropyDisplay = entropy > 1000 ? '> 1000' : Math.round(entropy);

    // ---- Crack time ----
    let crackTime = 'seconds';
    const guesses = Math.pow(2, entropy);
    if (guesses > 1e18) crackTime = 'centuries';
    else if (guesses > 1e15) crackTime = 'millions of years';
    else if (guesses > 1e12) crackTime = 'thousands of years';
    else if (guesses > 1e9) crackTime = 'years';
    else if (guesses > 1e6) crackTime = 'days';
    else if (guesses > 1e4) crackTime = 'hours';
    else if (guesses > 1e2) crackTime = 'minutes';
    else crackTime = 'seconds';

    // ---- Type classification ----
    let type = 'Mixed';
    if (words.length >= 3 && len >= 16) type = 'Passphrase';
    else if (/^[0-9]+$/.test(pwd)) type = 'PIN-like';
    else if (/^[a-zA-Z]+$/.test(pwd) && len > 6) type = 'Alphabetic';
    else if (/^[a-zA-Z0-9]+$/.test(pwd) && len > 8) type = 'Alphanumeric';
    else if (/^[A-Z][a-z]+[0-9]+$/.test(pwd)) type = 'Mixed Human-style';
    else if (/^[a-z]+[0-9]+[a-z]+/.test(pwd)) type = 'Pattern-based';
    else if (/[^a-zA-Z0-9\s]/.test(pwd) && len > 8) type = 'Random String';
    else if (kbPatterns.test(pwd)) type = 'Keyboard Walk';
    else if (/(.)\1{2,}/.test(pwd)) type = 'Repeated-character';
    else if (yearPattern.test(pwd)) type = 'Date-based';
    else if (personalPenalty > 5) type = 'Personal-info-based';
    else if (dictPenalty > 5) type = 'Dictionary-based';
    else if (leetAttempt !== lowerPwd && dictPenalty > 0) type = 'Leetspeak';

    // ---- Final score (0-100) ----
    let score = lengthScore + diversityScore + uniquenessScore + passphraseBonus;
    score -= (patternPenalty + dictPenalty + personalPenalty + blocklistPenalty);
    score = Math.max(0, Math.min(100, score));

    // ---- Strength level ----
    let level, label;
    if (score >= 80) { level = 'Very Strong'; label = '🟢 Very Strong'; }
    else if (score >= 60) { level = 'Strong'; label = '🔵 Strong'; }
    else if (score >= 40) { level = 'Moderate'; label = '🟡 Moderate'; }
    else if (score >= 20) { level = 'Weak'; label = '🟠 Weak'; }
    else { level = 'Very Weak'; label = '🔴 Very Weak'; }

    // ---- Guessability ----
    let guessability = 'Very Easy';
    if (score >= 80) guessability = 'Extremely Hard';
    else if (score >= 60) guessability = 'Hard';
    else if (score >= 40) guessability = 'Moderate';
    else if (score >= 20) guessability = 'Easy';

    // ---- Pattern risk ----
    let patternRisk = 'Low';
    if (patternPenalty > 15) patternRisk = 'High';
    else if (patternPenalty > 5) patternRisk = 'Medium';

    // ---- Suggestions ----
    const suggestions = [];
    if (len < 12) suggestions.push('Increase length to at least 12 characters');
    if (uniqueRatio < 0.6 && len > 0) suggestions.push('Add more unique characters');
    if (!hasUpper) suggestions.push('Include uppercase letters');
    if (!hasLower) suggestions.push('Include lowercase letters');
    if (!hasNumber) suggestions.push('Include numbers');
    if (!hasSymbol) suggestions.push('Include special characters (!@#$...)');
    if (seqPatterns.test(pwd)) suggestions.push('Avoid sequential patterns (abc, 123)');
    if (kbPatterns.test(pwd)) suggestions.push('Avoid keyboard walking patterns');
    if (/(.)\1{2,}/.test(pwd)) suggestions.push('Avoid repeated characters (aaa, 111)');
    if (dictPenalty > 5) suggestions.push('Avoid common dictionary words');
    if (personalPenalty > 5) suggestions.push('Avoid personal information (name, birth year)');
    if (blocklistPenalty > 10) suggestions.push('Your password appears on common password lists');
    if (words.length >= 3 && len >= 16) suggestions.push('Great passphrase! Keep it unpredictable');
    if (suggestions.length === 0) suggestions.push('Excellent password! Keep it safe.');

    // ---- Detailed analysis items ----
    const details = [
        { label: 'Length', value: `${len} chars`, good: len >= 12 },
        { label: 'Lowercase', value: hasLower ? '✔️' : '❌', good: hasLower },
        { label: 'Uppercase', value: hasUpper ? '✔️' : '❌', good: hasUpper },
        { label: 'Numbers', value: hasNumber ? '✔️' : '❌', good: hasNumber },
        { label: 'Symbols', value: hasSymbol ? '✔️' : '❌', good: hasSymbol },
        { label: 'Spaces', value: hasSpace ? '✔️' : '❌', good: hasSpace },
        { label: 'Unicode', value: hasUnicode ? '✔️' : '❌', good: hasUnicode },
        { label: 'Unique chars', value: `${uniqueChars} / ${len}`, good: uniqueRatio > 0.7 },
        { label: 'Entropy (bits)', value: entropyDisplay, good: entropy > 60 },
        { label: 'Guessability', value: guessability, good: guessability === 'Hard' || guessability === 'Extremely Hard' },
        { label: 'Pattern risk', value: patternRisk, good: patternRisk === 'Low' },
        { label: 'Dictionary risk', value: dictPenalty > 5 ? '⚠️ High' : '✅ Low', good: dictPenalty <= 5 },
    ];

    // ---- Explanation ----
    let explanation = `<p><strong>Score: ${Math.round(score)}/100</strong> — ${level}</p>`;
    explanation += `<p>${label}</p>`;
    explanation += `<p>${getScoreExplanation(score)}</p>`;
    let plus = [], minus = [];
    if (lengthScore > 15) plus.push('Long length');
    if (diversityScore > 12) plus.push('Good character diversity');
    if (passphraseBonus > 5) plus.push('Passphrase structure');
    if (patternPenalty > 10) minus.push('Patterns detected');
    if (dictPenalty > 10) minus.push('Dictionary words');
    if (blocklistPenalty > 10) minus.push('Common password');
    if (plus.length) explanation += `<p><span class="positive">+ ${plus.join(', ')}</span></p>`;
    if (minus.length) explanation += `<p><span class="negative">- ${minus.join(', ')}</span></p>`;

    return {
        score,
        level,
        label,
        crackTime,
        entropyDisplay,
        type,
        guessability,
        patternRisk,
        details,
        suggestions,
        explanation,
        raw: { len, uniqueRatio, patternPenalty, dictPenalty, personalPenalty, blocklistPenalty, passphraseBonus }
    };
}

function getScoreExplanation(score) {
    if (score >= 80) return 'Excellent! Long, unpredictable, and diverse. No common patterns or dictionary words.';
    if (score >= 60) return 'Good password. Has decent length and variety. Avoids obvious pitfalls.';
    if (score >= 40) return 'Moderate. Could be improved with more length, diversity, or by removing patterns.';
    if (score >= 20) return 'Weak. Too short, predictable, or contains common words. Easily guessable.';
    return 'Very weak. Extremely short, common, or patterned. Change immediately.';
}

// -------- Render Results (extended to include ring & stats) --------
function renderResults(r) {
    strengthLabel.textContent = r.label;
    strengthScore.textContent = `${Math.round(r.score)}/100`;
    meterFill.style.width = `${r.score}%`;
    strengthSummary.textContent = `${r.label} — ${r.crackTime}`;
    crackTimeEl.textContent = `⏱️ ${r.crackTime}`;
    passwordTypeEl.textContent = r.type;
    entropyValueEl.textContent = r.entropyDisplay;
    guessabilityEl.textContent = r.guessability;
    patternRiskEl.textContent = r.patternRisk;

    analysisGrid.innerHTML = '';
    r.details.forEach(d => {
        const div = document.createElement('div');
        div.className = 'analysis-item';
        const cls = d.good ? 'good' : 'bad';
        div.innerHTML = `<span class="label">${d.label}</span><span class="value ${cls}">${d.value}</span>`;
        analysisGrid.appendChild(div);
    });

    suggestionsList.innerHTML = '';
    r.suggestions.forEach(s => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.innerHTML = `<span class="icon">💡</span><span>${s}</span>`;
        suggestionsList.appendChild(div);
    });

    explanationContent.innerHTML = r.explanation;
}

// -------- Update Ring --------
function updateRing(score, level) {
    const circumference = 339.292;
    const offset = circumference - (score / 100) * circumference;
    ringFill.style.strokeDashoffset = offset;
    ringLabel.textContent = level;
    ringScore.textContent = `${Math.round(score)}`;
    let color;
    if (score >= 80) color = '#1dd1a1';
    else if (score >= 60) color = '#48dbfb';
    else if (score >= 40) color = '#feca57';
    else if (score >= 20) color = '#ff9f43';
    else color = '#ff6b6b';
    ringFill.style.stroke = color;
}

// -------- Tip Rotation --------
function startTipRotation() {
    tipIndex = 0;
    updateTip();
    setInterval(updateTip, 8000);
}
function updateTip() {
    tipContent.textContent = tips[tipIndex % tips.length];
    tipIndex++;
}

// -------- Generator (enhanced with modes) --------
function generatePassword(length, useUpper, useLower, useNumbers, useSymbols, useSpaces, excludeSimilar, excludeAmbiguous, mode) {
    let chars = '';
    if (useLower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (useUpper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useNumbers) chars += '0123456789';
    if (useSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (useSpaces) chars += ' ';

    if (excludeSimilar) chars = chars.replace(/[il1LoO0]/g, '');
    if (excludeAmbiguous) chars = chars.replace(/[{}[\]()\/\\'\"`~,;:.<>]/g, '');

    if (!chars) return 'Error: No character sets selected';

    if (mode === 'passphrase') {
        return generatePassphrase(Math.floor(length / 4) || 3);
    } else if (mode === 'pronounceable') {
        const cons = 'bcdfghjklmnpqrstvwxyz';
        const vows = 'aeiou';
        let pwd = '';
        for (let i = 0; i < length; i++) {
            pwd += (i % 2 === 0) ? cons[Math.floor(Math.random() * cons.length)] : vows[Math.floor(Math.random() * vows.length)];
        }
        return pwd;
    } else if (mode === 'banking') {
        const bankChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=';
        let pwd = '';
        for (let i = 0; i < length; i++) {
            pwd += bankChars[Math.floor(Math.random() * bankChars.length)];
        }
        return pwd;
    } else {
        // random secure
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
}

function generatePassphrase(wordCount = 4) {
    const wordList = ['apple', 'banana', 'cherry', 'dragon', 'eagle', 'forest', 'garden', 'harbor', 'island', 'jolly', 'knight', 'lighthouse', 'mountain', 'noble', 'ocean', 'pioneer', 'queen', 'river', 'silver', 'tiger', 'umbrella', 'valley', 'walnut', 'xenon', 'yonder', 'zeppelin'];
    const words = [];
    for (let i = 0; i < wordCount; i++) {
        const w = wordList[Math.floor(Math.random() * wordList.length)];
        words.push(w.charAt(0).toUpperCase() + w.slice(1));
    }
    const sep = ['-', '.', '_', ' '][Math.floor(Math.random() * 4)];
    return words.join(sep) + Math.floor(Math.random() * 100);
}

function updateGenerated() {
    const len = parseInt(genLength.value);
    const upper = genUpper.checked;
    const lower = genLower.checked;
    const numbers = genNumbers.checked;
    const symbols = genSymbols.checked;
    const spaces = genSpaces.checked;
    const exclSim = genExcludeSimilar.checked;
    const exclAmb = genExcludeAmbiguous.checked;
    const mode = genMode.value;
    const pwd = generatePassword(len, upper, lower, numbers, symbols, spaces, exclSim, exclAmb, mode);
    generatedPassword.value = pwd;
}

genLength.addEventListener('input', () => {
    genLengthDisplay.textContent = genLength.value;
    updateGenerated();
});
['genUpper','genLower','genNumbers','genSymbols','genSpaces','genExcludeSimilar','genExcludeAmbiguous','genMode'].forEach(id => {
    document.getElementById(id).addEventListener('change', updateGenerated);
});
regenerateBtn.addEventListener('click', updateGenerated);
generateFromPanel.addEventListener('click', updateGenerated);

generateBtn.addEventListener('click', () => {
    generatorOverlay.classList.add('active');
    updateGenerated();
});
generatePassphraseBtn.addEventListener('click', () => {
    generatorOverlay.classList.add('active');
    genMode.value = 'passphrase';
    updateGenerated();
});
closeGenerator.addEventListener('click', () => generatorOverlay.classList.remove('active'));
generatorOverlay.addEventListener('click', (e) => {
    if (e.target === generatorOverlay) generatorOverlay.classList.remove('active');
});
copyGenerated.addEventListener('click', () => copyText(generatedPassword.value));

// -------- Compare --------
compareBtn.addEventListener('click', () => {
    compareOverlay.classList.add('active');
    compareA.value = passwordInput.value || '';
    compareB.value = '';
    compareResults.innerHTML = '';
});
closeCompare.addEventListener('click', () => compareOverlay.classList.remove('active'));
compareOverlay.addEventListener('click', (e) => {
    if (e.target === compareOverlay) compareOverlay.classList.remove('active');
});

compareRun.addEventListener('click', () => {
    const a = compareA.value.trim();
    const b = compareB.value.trim();
    if (!a || !b) { compareResults.innerHTML = '<p style="color: var(--badge-weak);">Please enter both passwords.</p>'; return; }
    const resA = runFullAnalysis(a);
    const resB = runFullAnalysis(b);
    let html = `<div class="compare-result-item"><span>Password A</span><span>${Math.round(resA.score)}/100 — ${resA.level}</span></div>`;
    html += `<div class="compare-result-item"><span>Password B</span><span>${Math.round(resB.score)}/100 — ${resB.level}</span></div>`;
    const diff = resA.score - resB.score;
    const winner = diff > 0 ? 'A is stronger' : (diff < 0 ? 'B is stronger' : 'Equal');
    html += `<div class="compare-result-item" style="font-weight:600;border-bottom:none;padding-top:0.5rem;"><span>Comparison</span><span>${winner} (${Math.abs(diff).toFixed(0)} point difference)</span></div>`;
    html += `<div style="margin-top:0.8rem;font-size:0.85rem;color:var(--text-muted);">`;
    html += `<div>🔍 A: ${resA.type} — ${resA.crackTime}</div>`;
    html += `<div>🔍 B: ${resB.type} — ${resB.crackTime}</div>`;
    html += `</div>`;
    compareResults.innerHTML = html;
});

// -------- Help modal --------
helpBtn.addEventListener('click', () => helpModal.classList.add('active'));
closeHelp.addEventListener('click', () => helpModal.classList.remove('active'));
helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) helpModal.classList.remove('active');
});

// ============================================================
//  NEW: Attack Report Functions
// ============================================================

function generateAttackReport(pwd, analysisResult) {
    const len = pwd.length;
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSymbol = /[^a-zA-Z0-9\s]/.test(pwd);
    const hasSpace = /\s/.test(pwd);
    const lowerPwd = pwd.toLowerCase();

    // ---- Dictionary risk ----
    const commonWords = ['password', '123456', 'qwerty', 'admin', 'welcome', 'letmein', 'monkey', 'dragon', 'master', 'sunshine', 'iloveyou', 'princess', 'rockyou', 'abc123', '123abc'];
    let dictRisk = 'Low';
    let dictDetails = 'No common dictionary words detected.';
    for (const word of commonWords) {
        if (lowerPwd.includes(word)) {
            dictRisk = 'High';
            dictDetails = `Contains common word "${word}".`;
            break;
        }
    }
    // Leetspeak check
    const leetMap = { '4': 'a', '3': 'e', '1': 'i', '0': 'o', '5': 's', '7': 't' };
    let leetAttempt = lowerPwd;
    for (const [k, v] of Object.entries(leetMap)) {
        leetAttempt = leetAttempt.replaceAll(k, v);
    }
    if (leetAttempt !== lowerPwd) {
        for (const word of commonWords) {
            if (leetAttempt.includes(word)) {
                dictRisk = 'High';
                dictDetails += ' Leetspeak substitution detected.';
                break;
            }
        }
    }

    // ---- Pattern risk (reuse from analysis) ----
    const seqPatterns = /(012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i;
    const kbPatterns = /(qwerty|asdf|zxcv|qwert|asdfg|zxcvb|qwertyuiop|asdfghjkl|zxcvbnm)/i;
    let patternRisk = 'Low';
    let patternDetails = 'No obvious patterns.';
    if (seqPatterns.test(pwd) || kbPatterns.test(pwd) || /(.)\1{2,}/.test(pwd) || /(.{2,})\1/.test(pwd)) {
        patternRisk = 'High';
        patternDetails = 'Sequential, keyboard, or repeated patterns detected.';
    }

    // ---- Extra patterns ----
    let extraPatterns = [];
    if (seqPatterns.test(pwd)) extraPatterns.push('Sequential letters/numbers');
    if (kbPatterns.test(pwd)) extraPatterns.push('Keyboard walk');
    if (/(.)\1{2,}/.test(pwd)) extraPatterns.push('Repeated characters');
    if (/(.{2,})\1/.test(pwd)) extraPatterns.push('Repeated blocks');
    if (/\b(19|20)\d{2}\b/.test(pwd)) extraPatterns.push('Year pattern');
    if (/^(0[1-9]|1[0-2])[\/\-](0[1-9]|[12][0-9]|3[01])[\/\-](19|20)\d{2}/.test(pwd)) extraPatterns.push('Date pattern');
    if (extraPatterns.length === 0) extraPatterns.push('No extra risky patterns');

    // ---- Crack time & entropy ----
    const crackTime = analysisResult.crackTime;
    const entropy = analysisResult.entropyDisplay;

    // ---- Predictability ----
    let predictability = 'Random';
    if (analysisResult.type === 'Dictionary-based' || analysisResult.type === 'Leetspeak' || dictRisk === 'High') predictability = 'Dictionary-like';
    else if (analysisResult.type === 'Keyboard Walk' || analysisResult.type === 'Pattern-based') predictability = 'Pattern-based';
    else if (analysisResult.type === 'Passphrase') predictability = 'Passphrase';
    else if (analysisResult.type === 'Date-based' || analysisResult.type === 'Personal-info-based') predictability = 'Personal info';

    // ---- Weakest path ----
    let weakestPath = 'Brute-force';
    if (dictRisk === 'High') weakestPath = 'Dictionary attack';
    else if (patternRisk === 'High') weakestPath = 'Pattern guessing';

    // ---- Summary ----
    let summary = '';
    if (crackTime === 'centuries' || crackTime === 'millions of years' || crackTime === 'thousands of years') {
        summary = 'Very strong resistance against all common attacks.';
    } else if (crackTime === 'years' || crackTime === 'days') {
        summary = 'Moderate resistance; consider increasing length and randomness.';
    } else {
        summary = 'Weak resistance; improve with longer, more random characters.';
    }

    return {
        dictRisk,
        dictDetails,
        patternRisk,
        patternDetails,
        extraPatterns,
        crackTime,
        entropy,
        predictability,
        weakestPath,
        summary
    };
}

function renderAttackReport(report) {
    if (!report) {
        attackContent.innerHTML = `<div class="attack-placeholder"><p>Enter a password to see attack resistance details.</p></div>`;
        return;
    }
    const riskClass = (risk) => {
        if (risk === 'Low') return 'risk-low';
        if (risk === 'Medium') return 'risk-medium';
        return 'risk-high';
    };
    let html = `
        <div class="attack-section">
            <h4>🔍 Dictionary & Brute‑force Resistance</h4>
            <div class="attack-item"><span class="label">Dictionary risk</span><span class="value ${riskClass(report.dictRisk)}">${report.dictRisk}</span></div>
            <div class="attack-item" style="border-bottom:none; font-size:0.85rem; color:var(--text-muted);">${report.dictDetails}</div>
            <div class="attack-item"><span class="label">Brute‑force resistance</span><span class="value">${report.crackTime}</span></div>
        </div>
        <div class="attack-section">
            <h4>🧩 Pattern Checks</h4>
            <div class="attack-item"><span class="label">Pattern risk</span><span class="value ${riskClass(report.patternRisk)}">${report.patternRisk}</span></div>
            <div class="attack-item" style="border-bottom:none; font-size:0.85rem; color:var(--text-muted);">${report.patternDetails}</div>
            <div class="attack-item" style="border-bottom:none; font-size:0.85rem; color:var(--text-muted);">Detected: ${report.extraPatterns.join(', ')}</div>
        </div>
        <div class="attack-section">
            <h4>📊 Entropy & Predictability</h4>
            <div class="attack-item"><span class="label">Entropy (bits)</span><span class="value">${report.entropy}</span></div>
            <div class="attack-item"><span class="label">Predictability</span><span class="value">${report.predictability}</span></div>
            <div class="attack-item"><span class="label">Weakest path</span><span class="value">${report.weakestPath}</span></div>
        </div>
        <div class="attack-section">
            <h4>⏱️ Crack‑time Estimate</h4>
            <div class="attack-item"><span class="label">Estimated time</span><span class="value">${report.crackTime}</span></div>
        </div>
        <div class="attack-summary">${report.summary}</div>
    `;
    attackContent.innerHTML = html;
}

// -------- Init --------
initAuth();