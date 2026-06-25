/* ============================
   KAMAL DATA APP — APP.JS
   ============================ */

// ── STATE ──────────────────────────────────────────────
const STATE = {
  balance: 0,
  balanceVisible: true,
  transactions: [],
  selectedNetwork: 'MTN',
  selectedPlanData: null,
  pinBuffer: [],
  pinCallback: null,
  totalSpent: 0,
};

// ── DATA PLANS ─────────────────────────────────────────
const DATA_PLANS = {
  MTN: [
    { size: '500MB', days: '30 days', price: 150 },
    { size: '1GB',   days: '30 days', price: 300 },
    { size: '2GB',   days: '30 days', price: 500 },
    { size: '3GB',   days: '30 days', price: 700 },
    { size: '5GB',   days: '30 days', price: 1000 },
    { size: '10GB',  days: '30 days', price: 2000 },
    { size: '20GB',  days: '30 days', price: 3500 },
    { size: '50GB',  days: '30 days', price: 7500 },
  ],
  Airtel: [
    { size: '500MB', days: '14 days', price: 200 },
    { size: '1.5GB', days: '30 days', price: 400 },
    { size: '3GB',   days: '30 days', price: 700 },
    { size: '5GB',   days: '30 days', price: 1200 },
    { size: '10GB',  days: '30 days', price: 2200 },
    { size: '15GB',  days: '30 days', price: 3000 },
  ],
  Glo: [
    { size: '1GB',   days: '30 days', price: 250 },
    { size: '2.5GB', days: '30 days', price: 500 },
    { size: '5GB',   days: '30 days', price: 1000 },
    { size: '10GB',  days: '30 days', price: 2000 },
    { size: '50GB',  days: '30 days', price: 8000 },
  ],
  '9mobile': [
    { size: '500MB', days: '30 days', price: 100 },
    { size: '1GB',   days: '30 days', price: 200 },
    { size: '2GB',   days: '30 days', price: 500 },
    { size: '5GB',   days: '30 days', price: 1500 },
    { size: '11GB',  days: '30 days', price: 2000 },
  ],
};

// ── SPLASH ─────────────────────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.style.opacity = '0';
    setTimeout(() => {
      splash.style.display = 'none';
      document.getElementById('app').classList.remove('hidden');
      renderPlans('MTN');
    }, 500);
  }, 2400);
});

// ── WALLET ─────────────────────────────────────────────
function toggleBalance() {
  STATE.balanceVisible = !STATE.balanceVisible;
  const el = document.getElementById('balanceDisplay');
  const btn = document.getElementById('eyeBtn');
  el.textContent = STATE.balanceVisible
    ? formatNum(STATE.balance)
    : '••••••';
  btn.innerHTML = STATE.balanceVisible
    ? '<i class="fa fa-eye"></i>'
    : '<i class="fa fa-eye-slash"></i>';
}

function updateBalanceDisplay() {
  const el = document.getElementById('balanceDisplay');
  if (STATE.balanceVisible) el.textContent = formatNum(STATE.balance);
}

function openFundWallet() { openModal('fundModal'); }

function setAmount(val) {
  document.getElementById('fundAmount').value = val;
}

function fundWallet() {
  const amt = parseFloat(document.getElementById('fundAmount').value);
  if (!amt || amt < 100) { showToast('Minimum funding is ₦100'); return; }
  closeModal('fundModal');
  showPIN(() => {
    showLoader('Processing payment...');
    setTimeout(() => {
      STATE.balance += amt;
      addTransaction({
        type: 'credit',
        title: 'Wallet Funded',
        sub: 'Via OPay Transfer',
        amount: amt,
        icon: 'fa fa-wallet',
        iconColor: '#00C896',
      });
      updateBalanceDisplay();
      document.getElementById('fundAmount').value = '';
      hideLoader();
      showToast(`₦${formatNum(amt)} added to wallet!`);
    }, 2200);
  });
}

// ── BUY DATA ───────────────────────────────────────────
function renderPlans(network) {
  const grid = document.getElementById('planGrid');
  const plans = DATA_PLANS[network] || [];
  grid.innerHTML = plans.map((p, i) => `
    <div class="plan-item" onclick="selectPlan(this, ${i}, '${network}')">
      <div class="plan-size">${p.size}</div>
      <div class="plan-days">${p.days}</div>
      <div class="plan-price">₦${formatNum(p.price)}</div>
    </div>
  `).join('');
  document.getElementById('selectedPlan').value = '';
  STATE.selectedPlanData = null;
}

function selectPlan(el, index, network) {
  document.querySelectorAll('.plan-item').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
  const plan = DATA_PLANS[network][index];
  STATE.selectedPlanData = plan;
  document.getElementById('selectedPlan').value = `${plan.size} — ${plan.days} — ₦${formatNum(plan.price)}`;
}

function purchaseData() {
  const phone = document.getElementById('dataPhone').value.trim();
  if (!phone || phone.length < 11) { showToast('Enter a valid 11-digit phone number'); return; }
  if (!STATE.selectedPlanData)      { showToast('Please select a data plan'); return; }
  const plan = STATE.selectedPlanData;
  if (STATE.balance < plan.price) { showToast('Insufficient wallet balance. Fund wallet first.'); return; }
  closeModal('dataModal');
  showPIN(() => {
    showLoader(`Sending ${plan.size} to ${phone}...`);
    setTimeout(() => {
      STATE.balance -= plan.price;
      STATE.totalSpent += plan.price;
      addTransaction({
        type: 'debit',
        title: `${STATE.selectedNetwork} ${plan.size} Data`,
        sub: phone,
        amount: plan.price,
        icon: 'fa fa-wifi',
        iconColor: '#0052FF',
      });
      updateBalanceDisplay();
      hideLoader();
      showToast(`${plan.size} sent to ${phone} ✓`);
      document.getElementById('dataPhone').value = '';
      document.getElementById('selectedPlan').value = '';
      STATE.selectedPlanData = null;
      document.querySelectorAll('.plan-item').forEach(p => p.classList.remove('selected'));
    }, 2500);
  });
}

// ── BUY AIRTIME ────────────────────────────────────────
function purchaseAirtime() {
  const phone = document.getElementById('airtimePhone').value.trim();
  const amt   = parseFloat(document.getElementById('airtimeAmount').value);
  if (!phone || phone.length < 11)  { showToast('Enter a valid 11-digit phone number'); return; }
  if (!amt || amt < 50)              { showToast('Minimum airtime is ₦50'); return; }
  if (STATE.balance < amt)           { showToast('Insufficient wallet balance. Fund wallet first.'); return; }
  closeModal('airtimeModal');
  showPIN(() => {
    showLoader(`Sending ₦${formatNum(amt)} airtime to ${phone}...`);
    setTimeout(() => {
      STATE.balance -= amt;
      STATE.totalSpent += amt;
      addTransaction({
        type: 'debit',
        title: `${STATE.selectedNetwork} Airtime`,
        sub: phone,
        amount: amt,
        icon: 'fa fa-phone',
        iconColor: '#00C896',
      });
      updateBalanceDisplay();
      hideLoader();
      showToast(`₦${formatNum(amt)} airtime sent to ${phone} ✓`);
      document.getElementById('airtimePhone').value = '';
      document.getElementById('airtimeAmount').value = '';
    }, 2000);
  });
}

// ── CABLE TV ───────────────────────────────────────────
function purchaseCable() {
  const card = document.getElementById('cableCard').value.trim();
  const plan = document.getElementById('cablePlan').value;
  if (!card)  { showToast('Enter your Smart Card / IUC number'); return; }
  if (!plan)  { showToast('Select a subscription plan'); return; }
  const planLabel = document.getElementById('cablePlan').options[document.getElementById('cablePlan').selectedIndex].text;
  const priceMatch = planLabel.match(/₦([\d,]+)/);
  const price = priceMatch ? parseInt(priceMatch[1].replace(',', '')) : 0;
  if (STATE.balance < price) { showToast('Insufficient wallet balance. Fund wallet first.'); return; }
  closeModal('cableModal');
  showPIN(() => {
    showLoader('Subscribing...');
    setTimeout(() => {
      STATE.balance -= price;
      STATE.totalSpent += price;
      addTransaction({
        type: 'debit',
        title: `Cable TV — ${planLabel.split(' -')[0]}`,
        sub: `Card: ${card}`,
        amount: price,
        icon: 'fa fa-tv',
        iconColor: '#FF6B35',
      });
      updateBalanceDisplay();
      hideLoader();
      showToast('Cable TV subscription successful ✓');
    }, 2200);
  });
}

// ── ELECTRICITY ────────────────────────────────────────
function purchaseElectricity() {
  const disco  = document.getElementById('discoSelect').value;
  const meter  = document.getElementById('meterNum').value.trim();
  const amount = parseFloat(document.getElementById('electricAmount').value);
  if (!disco)        { showToast('Select a Disco'); return; }
  if (!meter)        { showToast('Enter your meter number'); return; }
  if (!amount || amount < 500) { showToast('Minimum electricity payment is ₦500'); return; }
  if (STATE.balance < amount)  { showToast('Insufficient wallet balance'); return; }
  closeModal('electricityModal');
  showPIN(() => {
    showLoader('Processing electricity payment...');
    setTimeout(() => {
      const token = generateToken();
      STATE.balance -= amount;
      STATE.totalSpent += amount;
      addTransaction({
        type: 'debit',
        title: `${disco} — Electricity`,
        sub: `Token: ${token}`,
        amount,
        icon: 'fa fa-bolt',
        iconColor: '#FFB800',
      });
      updateBalanceDisplay();
      hideLoader();
      showToast(`Token: ${token} ✓`);
    }, 2500);
  });
}

// ── TRANSFER ───────────────────────────────────────────
function transferFunds() {
  const recipient = document.getElementById('transferRecipient').value.trim();
  const amount    = parseFloat(document.getElementById('transferAmount').value);
  const note      = document.getElementById('transferNote').value.trim();
  if (!recipient)        { showToast('Enter recipient phone or account'); return; }
  if (!amount || amount < 50)  { showToast('Minimum transfer is ₦50'); return; }
  if (STATE.balance < amount)  { showToast('Insufficient wallet balance'); return; }
  closeModal('transferModal');
  showPIN(() => {
    showLoader('Sending money...');
    setTimeout(() => {
      STATE.balance -= amount;
      STATE.totalSpent += amount;
      addTransaction({
        type: 'debit',
        title: 'Transfer',
        sub: note || recipient,
        amount,
        icon: 'fa fa-paper-plane',
        iconColor: '#7C3AED',
      });
      updateBalanceDisplay();
      hideLoader();
      showToast(`₦${formatNum(amount)} sent to ${recipient} ✓`);
    }, 2200);
  });
}

// ── VOUCHER ────────────────────────────────────────────
function redeemVoucher() {
  const code = document.getElementById('voucherCode').value.trim().toUpperCase();
  if (!code || code.length < 8) { showToast('Enter a valid voucher code'); return; }
  closeModal('voucherModal');
  showLoader('Validating voucher...');
  setTimeout(() => {
    // Simulate voucher amounts (demo)
    const demoAmounts = { 'KAMAL500': 500, 'DATA1000': 1000, 'FREE200': 200 };
    const reward = demoAmounts[code] || Math.floor(Math.random() * 500 + 100);
    STATE.balance += reward;
    addTransaction({
      type: 'credit',
      title: 'Voucher Redeemed',
      sub: `Code: ${code}`,
      amount: reward,
      icon: 'fa fa-ticket',
      iconColor: '#EF4444',
    });
    updateBalanceDisplay();
    hideLoader();
    showToast(`Voucher redeemed! ₦${formatNum(reward)} added ✓`);
    document.getElementById('voucherCode').value = '';
  }, 1800);
}

// ── NETWORK SELECTION ──────────────────────────────────
function selectNetwork(btn, network) {
  STATE.selectedNetwork = network;
  const parent = btn.closest('.network-grid');
  parent.querySelectorAll('.network-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  // Re-render plans if we're in data modal
  const planGrid = document.getElementById('planGrid');
  if (planGrid) renderPlans(network);
}

// ── TOGGLE GROUP ───────────────────────────────────────
function selectToggle(btn) {
  btn.closest('.toggle-group').querySelectorAll('.toggle-btn')
    .forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ── TRANSACTIONS ───────────────────────────────────────
function addTransaction(txn) {
  txn.date = new Date();
  txn.id   = Date.now();
  STATE.transactions.unshift(txn);
  renderRecent();
  updateProfileStats();
}

function renderRecent() {
  const list = document.getElementById('recentList');
  const recent = STATE.transactions.slice(0, 5);
  if (!recent.length) {
    list.innerHTML = `<div class="empty-state"><i class="fa fa-receipt"></i><p>No transactions yet</p></div>`;
    return;
  }
  list.innerHTML = recent.map(txnHTML).join('');
}

function showHistory() {
  const body = document.getElementById('historyBody');
  if (!STATE.transactions.length) {
    body.innerHTML = `<div class="empty-state"><i class="fa fa-receipt"></i><p>No transactions yet</p></div>`;
  } else {
    body.innerHTML = STATE.transactions.map(txnHTML).join('');
  }
  openModal('historyModal');
}

function txnHTML(t) {
  const sign = t.type === 'debit' ? '-' : '+';
  const cls  = t.type === 'debit' ? 'debit' : 'credit';
  return `
    <div class="txn-item">
      <div class="txn-icon" style="background:${t.iconColor}">
        <i class="${t.icon}"></i>
      </div>
      <div class="txn-info">
        <div class="txn-title">${t.title}</div>
        <div class="txn-sub">${t.sub}</div>
      </div>
      <div class="txn-right">
        <div class="txn-amount ${cls}">${sign}₦${formatNum(t.amount)}</div>
        <div class="txn-date">${formatDate(t.date)}</div>
      </div>
    </div>
  `;
}

// ── PROFILE ────────────────────────────────────────────
function showProfile() {
  updateProfileStats();
  openModal('profileModal');
}

function updateProfileStats() {
  document.getElementById('statTxn').textContent   = STATE.transactions.length;
  document.getElementById('statSpent').textContent = `₦${formatNum(STATE.totalSpent)}`;
}

function shareApp() {
  const text = 'Check out Kamal Data App — Buy data, airtime & pay bills instantly! 🚀';
  if (navigator.share) {
    navigator.share({ title: 'Kamal Data App', text });
  } else {
    copyToClipboard(text);
    showToast('Share link copied!');
  }
}

// ── NOTIFICATIONS ──────────────────────────────────────
function showNotif() {
  document.getElementById('notifBadge').style.display = 'none';
  openModal('notifModal');
}

// ── PIN ────────────────────────────────────────────────
function showPIN(callback) {
  STATE.pinBuffer = [];
  STATE.pinCallback = callback;
  updatePinDots();
  openModal('pinModal');
}

function pinInput(num) {
  if (STATE.pinBuffer.length >= 4) return;
  STATE.pinBuffer.push(num);
  updatePinDots();
  if (STATE.pinBuffer.length === 4) {
    setTimeout(() => {
      closeModal('pinModal');
      if (STATE.pinCallback) STATE.pinCallback();
      STATE.pinBuffer = [];
      STATE.pinCallback = null;
      updatePinDots();
    }, 300);
  }
}

function pinClear() {
  STATE.pinBuffer.pop();
  updatePinDots();
}

function pinSubmit() {
  if (STATE.pinBuffer.length < 4) { showToast('Enter complete 4-digit PIN'); return; }
}

function updatePinDots() {
  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById(`pd${i}`);
    if (dot) dot.classList.toggle('filled', i <= STATE.pinBuffer.length);
  }
}

// ── MODAL HELPERS ──────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Close modal on backdrop click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ── TAB ROUTER ─────────────────────────────────────────
function openTab(tab) {
  const map = {
    data:        'dataModal',
    airtime:     'airtimeModal',
    cable:       'cableModal',
    electricity: 'electricityModal',
    transfer:    'transferModal',
    voucher:     'voucherModal',
  };
  if (map[tab]) openModal(map[tab]);
}

// ── LOADER ─────────────────────────────────────────────
function showLoader(msg = 'Processing...') {
  let el = document.getElementById('loaderOverlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loaderOverlay';
    el.className = 'loader-overlay';
    el.innerHTML = `<div class="loader-spinner"></div><div class="loader-text">${msg}</div>`;
    document.body.appendChild(el);
  } else {
    el.querySelector('.loader-text').textContent = msg;
    el.style.display = 'flex';
  }
}
function hideLoader() {
  const el = document.getElementById('loaderOverlay');
  if (el) el.style.display = 'none';
}

// ── TOAST ──────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ── COPY ───────────────────────────────────────────────
function copyText(text, btn) {
  copyToClipboard(text);
  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fa fa-check"></i> Copied!';
  setTimeout(() => btn.innerHTML = orig, 2000);
}
function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity  = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

// ── UTILS ──────────────────────────────────────────────
function formatNum(n) {
  return Number(n).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(d) {
  return new Date(d).toLocaleString('en-NG', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function generateToken() {
  return Array.from({ length: 5 }, () =>
    Math.floor(Math.random() * 9000 + 1000)
  ).join('-');
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
