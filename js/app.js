// ============================================================
// ConnectEase Korea — Main Application JavaScript
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initScrollReveal();
  initFAQ();

  const page = detectPage();
  if (page === 'home') initHomePage();
  if (page === 'plans') initPlansPage();
  if (page === 'apply') initApplyPage();
});

// ── Detect current page ──────────────────────────────────────
function detectPage() {
  const path = window.location.pathname;
  if (path.includes('plans')) return 'plans';
  if (path.includes('apply')) return 'apply';
  if (path.includes('contact')) return 'contact';
  return 'home';
}

// ── Header scroll effect ─────────────────────────────────────
function initHeader() {
  const header = document.getElementById('mainHeader');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  });
}

// ── Mobile menu toggle ───────────────────────────────────────
function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('navLinks');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    nav.classList.toggle('open');
  });
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      nav.classList.remove('open');
    });
  });
}

// ── Scroll reveal animation ──────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => observer.observe(el));
}

// ── FAQ accordion ────────────────────────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

// ── Toast notification ───────────────────────────────────────
function showToast(msg, type = 'success') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ── Product Card Rendering ───────────────────────────────────
function renderPlanCard(plan) {
  const logo = `images/${plan.provider.replace(/ /g, '').toLowerCase().replace('broadband', 'b').replace('u+', 'u')}-logo.svg`;
  
  // TASK 5: ⭐ Popular Highlight (Fancy Center Top)
  const isPopular = plan.speed === '500Mbps' && (plan.type === 'internet' || (plan.type === 'bundle' && plan.tvTier === 'Economy'));
  const popularBadge = isPopular ? `<div style="position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #ff8a00 0%, #ff5e00 100%); color: white; padding: 4px 20px; border-radius: 20px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 4px 12px rgba(255, 94, 0, 0.4); border: 2px solid white; z-index: 10; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 4px;">Popular</div>` : '';
  const extraClass = isPopular ? "product-card-popular" : "";

  // TASK 4: TV Tier Badge Position (Fancy Vertically Stacked Right Side - Zero Height Wrapper)
  const tvLabel = plan.type === 'bundle' ? `<div style="font-size: 0.75rem; font-weight: 700; background: linear-gradient(135deg, #ffffff 0%, #f0f4f6 100%); color: var(--color-primary-dark); padding: 4px 10px; border-radius: 12px; box-shadow: inset 0 1px 0 rgba(255,255,255,1), 0 2px 5px rgba(0,0,0,0.06); border: 1px solid var(--color-border); white-space: nowrap; display: flex; align-items: center; gap: 6px;">📺 ${plan.tvTier} TV</div>` : '';

  return `
    <a href="apply.html?isp=${encodeURIComponent(plan.provider)}&plan=${plan.id}" class="product-card ${extraClass}" id="card-${plan.id}">
      ${popularBadge}
      <div class="product-card-body" style="padding-top: var(--space-4);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--space-2);">
          <span class="product-brand" style="margin-top: 4px;">${plan.provider}</span>
          <div style="display: flex; flex-direction: column; align-items: flex-end;">
            <span class="speed-badge">${plan.speed}</span>
            ${plan.type === 'bundle' ? `<div style="height: 0; width: 100%; position: relative; z-index: 5;"><div style="position: absolute; right: 0; top: 8px;">${tvLabel}</div></div>` : ''}
          </div>
        </div>
        <h3 class="product-card-name" style="margin-bottom: var(--space-2); display: flex; align-items: center; flex-wrap: wrap;">
          ${plan.type === 'internet' ? 'Internet Only' : 'Internet + TV Bundle'}
        </h3>
        <div style="margin-bottom: var(--space-4);">
          <span class="wifi-included-badge">📶 + WiFi Included</span>
        </div>
        <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-2);">
          Installation Fee: ₩${plan.installationFee}
        </p>
        <div class="product-card-footer">
          <div class="product-price">
            <span class="product-price-value">₩${plan.monthlyFee}<span class="product-price-suffix">/mo</span></span>
          </div>
          <span class="btn btn-primary btn-sm">Apply</span>
        </div>
      </div>
    </a>
  `;
}

// ── Home Page Logic ──────────────────────────────────────────
function initHomePage() {
  const grid = document.getElementById('featuredGrid');
  const filters = document.getElementById('homeCategoryFilters');
  if (!grid || !filters) return;

  function renderFeatured(provider) {
    const providerPlans = PLANS.filter(p => (provider === 'all' || p.provider === provider) && p.type === 'internet');
    grid.innerHTML = providerPlans.map(renderPlanCard).join('');
  }

  filters.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
      document.querySelectorAll('#homeCategoryFilters .filter-btn').forEach(btn => btn.classList.remove('active'));
      e.target.classList.add('active');
      renderFeatured(e.target.dataset.filter);
    }
  });

  renderFeatured('KT');
}

// ── Plans Page Logic ────────────────────────────────────────
function initPlansPage() {
  const grid = document.getElementById('productsGrid');
  const catFilters = document.getElementById('categoryFilters');
  const typeFilters = document.getElementById('typeFilters');
  
  if (!grid || !catFilters || !typeFilters) return;

  function renderPlans() {
    const activeProvider = document.querySelector('#categoryFilters .filter-btn.active').dataset.filter;
    const activeType = document.querySelector('#typeFilters .filter-btn.active').dataset.filter;
    
    const filtered = PLANS.filter(p => {
      const matchProvider = activeProvider === 'all' || p.provider === activeProvider;
      const matchType = activeType === 'all' || p.type === activeType;
      return matchProvider && matchType;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<p class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 40px;">No plans found matching your criteria.</p>';
    } else {
      grid.innerHTML = filtered.map(renderPlanCard).join('');
    }
  }

  [catFilters, typeFilters].forEach(container => {
    container.addEventListener('click', (e) => {
      if (e.target.classList.contains('filter-btn')) {
        container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        renderPlans();
      }
    });
  });

  // Set initial state from URL or defaults
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('category');
  if (cat) {
    const btn = document.querySelector(`#categoryFilters .filter-btn[data-filter="${cat}"]`);
    if (btn) {
      document.querySelectorAll('#categoryFilters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }
  }

  renderPlans();
}

function initApplyPage() {
  const area = document.getElementById('orderFormArea');
  if (!area) return;

  const urlParams = new URLSearchParams(window.location.search);
  const selectedIsp = urlParams.get('isp');
  const selectedPlanId = urlParams.get('plan');

  let formState = {};

  renderStep1();

  // ── Step progress bar ────────────────────────────────────
  function renderStepProgress(step) {
    return `
      <div class="step-progress">
        <div class="step-progress-item ${step > 1 ? 'done' : step === 1 ? 'active' : ''}">
          <div class="step-circle">${step > 1 ? '✓' : '1'}</div>
          <span>Plan</span>
        </div>
        <div class="step-line ${step > 1 ? 'active' : ''}"></div>
        <div class="step-progress-item ${step > 2 ? 'done' : step === 2 ? 'active' : ''}">
          <div class="step-circle">${step > 2 ? '✓' : '2'}</div>
          <span>Information</span>
        </div>
        <div class="step-line ${step > 2 ? 'active' : ''}"></div>
        <div class="step-progress-item ${step === 3 ? 'active' : ''}">
          <div class="step-circle">3</div>
          <span>Review</span>
        </div>
      </div>
    `;
  }

  // ── File upload helper ───────────────────────────────────
  function setupFileUpload(uploadAreaId, fileInputId, fileNameId) {
    const uploadArea = document.getElementById(uploadAreaId);
    const fileInput = document.getElementById(fileInputId);
    const fileNameEl = document.getElementById(fileNameId);
    if (!uploadArea || !fileInput) return;

    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.style.borderColor = 'var(--color-primary)'; uploadArea.style.background = 'var(--color-primary-50)'; });
    uploadArea.addEventListener('dragleave', () => { uploadArea.style.borderColor = ''; uploadArea.style.background = ''; });
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.style.borderColor = ''; uploadArea.style.background = '';
      if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change'));
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        const file = fileInput.files[0];
        if (file.size > 10 * 1024 * 1024) {
          showToast('File is too large. Maximum size is 10MB.', 'error');
          fileInput.value = '';
          return;
        }
        if (fileNameEl) {
          fileNameEl.textContent = '✓ ' + file.name;
          fileNameEl.style.display = 'block';
        }
      }
    });
  }

  // ══════════════════════════════════════════════════════════
  //  STEP 1 — Plan Selection
  // ══════════════════════════════════════════════════════════
  function renderStep1() {
    area.innerHTML = `
      ${renderStepProgress(1)}
      <div class="step-card">
        <div class="step-card-header">
          <h2>Step 1 — Select Your Plan</h2>
          <p>Choose your internet service provider and plan. All plans include WiFi router.</p>
        </div>
        <div class="step-card-body">
          <div class="form-group">
            <label class="form-label">Preferred ISP <span class="required">*</span></label>
            <select id="ispSelect" class="form-select" required>
              <option value="">Select an Internet Service Provider</option>
              <option value="KT">KT</option>
              <option value="SK Broadband">SK Broadband</option>
              <option value="LG U+">LG U+</option>
            </select>
          </div>

          <div class="form-group" id="planGroup" style="display: none;">
            <label class="form-label">Selected Plan <span class="required">*</span></label>
            <select id="planSelect" class="form-select" required>
              <!-- Populated dynamically -->
            </select>
          </div>

          <div id="priceDisplay" style="display: none;">
            <div class="price-display-card">
              <div class="price-display-label">Monthly Fee (WiFi Included)</div>
              <div class="price-display-amount" id="displayMonthlyFee">₩0</div>
              <div style="margin-top: 8px; font-size: var(--font-size-sm); color: var(--color-text-secondary);">
                Installation Fee (One-time): <strong id="displayInstallFee">₩36,300</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <div></div>
          <button type="button" id="btnStep1Next" class="btn btn-primary btn-lg" disabled>Next Step →</button>
        </div>
      </div>
    `;

    const ispSelect = document.getElementById('ispSelect');
    const planSelect = document.getElementById('planSelect');
    const planGroup = document.getElementById('planGroup');
    const priceDisplay = document.getElementById('priceDisplay');
    const displayMonthlyFee = document.getElementById('displayMonthlyFee');
    const btnNext = document.getElementById('btnStep1Next');

    function updatePriceDisplay() {
      const planId = planSelect.value;
      if (!planId) {
        priceDisplay.style.display = 'none';
        btnNext.disabled = true;
        return;
      }
      const plan = PLANS.find(p => p.id === planId);
      if (!plan) return;
      const fee = parseInt(plan.monthlyFee.replace(/,/g, ''), 10);
      displayMonthlyFee.textContent = '₩' + fee.toLocaleString() + '/mo';
      priceDisplay.style.display = 'block';
      btnNext.disabled = false;
    }

    ispSelect.addEventListener('change', () => {
      const isp = ispSelect.value;
      if (!isp) {
        planGroup.style.display = 'none';
        priceDisplay.style.display = 'none';
        btnNext.disabled = true;
        return;
      }
      const filtered = PLANS.filter(p => p.provider === isp);
      planSelect.innerHTML = '<option value="">Choose a plan...</option>' +
        filtered.map(p => `
          <option value="${p.id}">
            ${p.speed} ${p.type === 'internet' ? 'Internet Only' : '+ ' + p.tvTier + ' TV'} + WiFi — ₩${p.monthlyFee}/mo
          </option>`).join('');
      planGroup.style.display = 'block';
      updatePriceDisplay();
    });

    planSelect.addEventListener('change', updatePriceDisplay);

    // Pre-select from URL params
    if (selectedIsp && selectedPlanId) {
      ispSelect.value = selectedIsp;
      ispSelect.dispatchEvent(new Event('change'));
      planSelect.value = selectedPlanId;
      planSelect.dispatchEvent(new Event('change'));
    } else if (formState.isp) {
      ispSelect.value = formState.isp;
      ispSelect.dispatchEvent(new Event('change'));
      if (formState.planId) {
        planSelect.value = formState.planId;
        planSelect.dispatchEvent(new Event('change'));
      }
    }

    btnNext.addEventListener('click', () => {
      if (!planSelect.value) {
        showToast('Please select a plan first.', 'error');
        return;
      }
      formState.isp = ispSelect.value;
      formState.planId = planSelect.value;
      formState.plan = PLANS.find(p => p.id === planSelect.value);
      renderStep2();
    });
  }

  // ══════════════════════════════════════════════════════════
  //  STEP 2 — Customer Information
  // ══════════════════════════════════════════════════════════
  function renderStep2() {
    // Calculate min date (2 business days from today)
    const today = new Date();
    let minDate = new Date(today);
    let businessDays = 0;
    while (businessDays < 2) {
      minDate.setDate(minDate.getDate() + 1);
      const day = minDate.getDay();
      if (day !== 0 && day !== 6) businessDays++;
    }
    const minDateStr = minDate.toISOString().split('T')[0];

  // Localization Setup
  const path = window.location.pathname;
  let locAutoDebit = 'Bank Account (Auto Debit)';
  let datePlaceholder = 'YYYY-MM-DD';
  let fpLocale = 'en';

  if (path.includes('/kr/')) { locAutoDebit = '은행 계좌 (자동이체)'; datePlaceholder = '연도-월-일'; fpLocale = 'ko'; }
  else if (path.includes('/th/')) { locAutoDebit = 'บัญชีธนาคาร (หักอัตโนมัติ)'; datePlaceholder = 'ปป-ดด-วว'; fpLocale = 'th'; }
  else if (path.includes('/vi/')) { locAutoDebit = 'Tài khoản ngân hàng (Ghi nợ tự động)'; datePlaceholder = 'YYYY-MM-DD'; fpLocale = 'vn'; }
  else if (path.includes('/cn/')) { locAutoDebit = '银行账户（自动扣款）'; datePlaceholder = '年-月-日'; fpLocale = 'zh'; }
  else if (path.includes('/ar/')) { locAutoDebit = 'حساب بنكي (خصم تلقائي)'; datePlaceholder = 'السنة-الشهر-اليوم'; fpLocale = 'ar'; }

  window.__locAutoDebit = locAutoDebit;

  setTimeout(() => {
    const txtEl = document.getElementById('txtAutoDebit');
    if (txtEl) txtEl.innerHTML = locAutoDebit;

    if (!document.getElementById('flatpickr-css')) {
      const link = document.createElement('link');
      link.id = 'flatpickr-css';
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css';
      document.head.appendChild(link);
    }
    
    if (!window.flatpickrIncluded) {
      window.flatpickrIncluded = true;
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/flatpickr';
      script.onload = () => {
        if (fpLocale !== 'en') {
          const l10nScript = document.createElement('script');
          l10nScript.src = `https://npmcdn.com/flatpickr/dist/l10n/${fpLocale}.js`;
          l10nScript.onload = () => initFlatpickr();
          document.head.appendChild(l10nScript);
        } else {
          initFlatpickr();
        }
      };
      document.head.appendChild(script);
    } else {
      initFlatpickr();
    }

    function initFlatpickr() {
      const input = document.getElementById('installDate');
      if (input && window.flatpickr) {
        input.type = 'text';
        input.placeholder = datePlaceholder;
        window.flatpickr(input, {
          minDate: minDateStr,
          locale: fpLocale === 'en' ? 'default' : window.flatpickr.l10ns[fpLocale]
        });
      }
    }
  }, 100);


    area.innerHTML = `
      ${renderStepProgress(2)}
      <div class="step-card">
        <div class="step-card-header">
          <h2>Step 2 — Customer Information</h2>
          <p>Please enter your details accurately. Fields marked with * are required.</p>
        </div>
        <form id="customerForm" class="step-card-body" novalidate>

          <div class="form-group">
            <label class="form-label">Full Name <span class="required">*</span></label>
            <input type="text" id="fullName" class="form-input" required placeholder="YOUR FULL NAME" value="${formState.fullName || ''}">
            <span class="form-hint">Exactly as shown on your ARC</span>
          </div>

          

          <div class="form-group">
            <label class="form-label">Korean Phone Number <span class="required">*</span></label>
            <input type="tel" id="phoneNumber" class="form-input" required placeholder="010-XXXX-XXXX" value="${formState.phone || ''}">
            <span class="form-hint">Must be a 010 number under your own name</span>
          </div>

          <div class="form-group">
            <label class="form-label">Installation Address <span class="required">*</span></label>
            <input type="text" id="installAddress" class="form-input" required placeholder="Full address including unit/apartment number" value="${formState.address || ''}">
            <span class="form-hint">Full address including unit/apartment number</span>
          </div>

          <div class="form-group">
            <label class="form-label">Preferred Installation Date <span class="required">*</span></label>
            <input type="date" id="installDate" class="form-input" required min="${minDateStr}" value="${formState.installDate || ''}">
            <span class="form-hint">Earliest available is 2 business days from today</span>
          </div>

          <!-- Payment Method -->
          <div class="form-group">
            <label class="form-label">Payment Method <span class="required">*</span></label>
            <div style="display: flex; flex-direction: column; gap: var(--space-3); margin-top: var(--space-2);">
              <label class="payment-option" style="display: flex; align-items: center; gap: var(--space-3); cursor: pointer; padding: var(--space-3) var(--space-4); border: 2px solid var(--color-border); border-radius: var(--radius-sm); transition: var(--transition-fast);">
                <input type="radio" name="paymentMethod" value="bank" style="width: auto; accent-color: var(--color-primary);" ${formState.paymentMethod === 'bank' ? 'checked' : ''}>
                <span style="font-weight: 500;" id="txtAutoDebit">Bank Account (Auto Debit)</span>
              </label>
              <label class="payment-option" style="display: flex; align-items: center; gap: var(--space-3); cursor: pointer; padding: var(--space-3) var(--space-4); border: 2px solid var(--color-border); border-radius: var(--radius-sm); transition: var(--transition-fast);">
                <input type="radio" name="paymentMethod" value="card" style="width: auto; accent-color: var(--color-primary);" ${formState.paymentMethod === 'card' ? 'checked' : ''}>
                <span style="font-weight: 500;">💳 Credit / Debit Card</span>
              </label>
            </div>
            <div style="margin-top: 8px; font-size: 0.85rem; color: var(--color-primary); font-weight: 500;">
              Must be under your own name (Korean bank account or Korean credit/debit card)
            </div>
          </div>

          <!-- Bank Account Fields -->
          <div id="bankFields" style="display: none; flex-direction: column; gap: var(--space-4);">
            <div class="form-group">
              <label class="form-label">Bank Account Book Photo <span class="required">*</span></label>
              <div class="form-file-upload" id="bankbookUpload">
                <input type="file" id="bankbookFile" accept=".jpg,.jpeg,.png,.pdf">
                <div class="upload-icon">📄</div>
                <p>Click to upload or drag and drop</p>
                <div class="file-types">Accepted: JPG, PNG, PDF — max 10MB</div>
              </div>
              <span class="form-hint">Please upload a photo of your bankbook showing your name and account number.</span>
              <div id="bankbookFileName" class="arc-file-name" style="display:none;"></div>
            </div>
          </div>

          <!-- Card Fields -->
          <div id="cardFields" style="display: none; flex-direction: column; gap: var(--space-4);">
            <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
              <div>
                <label class="form-label">Card Front Photo <span class="required">*</span></label>
                <div class="form-file-upload" id="cardUploadFront">
                  <input type="file" id="cardFileFront" accept=".jpg,.jpeg,.png,.pdf">
                  <div class="upload-icon">💳</div>
                  <p>Click to upload</p>
                </div>
                <span class="form-hint">Upload a clear photo of the front of your card.</span>
                <div id="cardFileNameFront" class="arc-file-name" style="display:none;"></div>
              </div>
              <div>
                <label class="form-label">Card Back Photo <span class="required">*</span></label>
                <div class="form-file-upload" id="cardUploadBack">
                  <input type="file" id="cardFileBack" accept=".jpg,.jpeg,.png,.pdf">
                  <div class="upload-icon">💳</div>
                  <p>Click to upload</p>
                </div>
                <span class="form-hint">Upload a clear photo of the back of your card.</span>
                <div id="cardFileNameBack" class="arc-file-name" style="display:none;"></div>
              </div>
            </div>
          </div>

          <!-- ARC Photo -->
          <div class="form-group">
            <label class="form-label">ARC Photo (Front) <span class="required">*</span></label>
            <div class="form-file-upload" id="arcUpload">
              <input type="file" id="arcFile" accept=".jpg,.jpeg,.png,.pdf">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 48px; height: 48px; margin-bottom: 8px; color: var(--color-text-muted);"><rect x="3" y="4" width="18" height="16" rx="3" ry="3"></rect><circle cx="9" cy="10" r="2.5"></circle><path d="M13 16c0-1.66-2-3-4-3s-4 1.34-4 3"></path><line x1="14" y1="10" x2="19" y2="10"></line><line x1="14" y1="14" x2="19" y2="14"></line></svg>
              <p>Click to upload or drag and drop</p>
              <div class="file-types">Accepted: JPG, JPEG, PNG, PDF — max 10MB</div>
            </div>
            <span class="form-hint">Upload a photo or scan of your Alien Registration Card.</span>
            <div id="arcFileName" class="arc-file-name" style="display:none;"></div>
          </div>

          <!-- Additional Notes -->
          <div class="form-group">
            <label class="form-label">Additional Notes <span style="color: var(--color-text-muted);">(Optional)</span></label>
            <textarea id="additionalNotes" class="form-textarea" rows="3" placeholder="Any special instructions or requests...">${formState.notes || ''}</textarea>
          </div>

          <!-- Confirmation -->
          <div class="confirm-checkbox-area">
            <label class="confirm-label">
              <input type="checkbox" id="confirmCheck" required>
              <span>I confirm that I have read the contract terms and understand that an early termination fee applies if I cancel before the contract end date. All submitted information is accurate.</span>
            </label>
          </div>
        </form>
        <div class="step-actions">
          <button type="button" id="btnStep2Back" class="btn btn-secondary btn-lg">← Back</button>
          <button type="button" id="btnStep2Next" class="btn btn-primary btn-lg">Review Application →</button>
        </div>
      </div>
    `;

    // Toggle payment fields
    const bankFields = document.getElementById('bankFields');
    const cardFields = document.getElementById('cardFields');

    function showPaymentFields(method) {
      bankFields.style.display = method === 'bank' ? 'flex' : 'none';
      cardFields.style.display = method === 'card' ? 'flex' : 'none';
      // Toggle required
      // Highlight selected
      document.querySelectorAll('.payment-option').forEach(opt => {
        const radio = opt.querySelector('input[type="radio"]');
        opt.style.borderColor = radio.checked ? 'var(--color-primary)' : 'var(--color-border)';
        opt.style.background = radio.checked ? 'var(--color-primary-50)' : 'transparent';
      });
    }

    // Initially hide both
    bankFields.style.display = 'none';
    cardFields.style.display = 'none';

    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
      radio.addEventListener('change', () => showPaymentFields(radio.value));
    });

    // Restore state if going back
    if (formState.paymentMethod) {
      showPaymentFields(formState.paymentMethod);
    }

    // File uploads
    setupFileUpload('arcUpload', 'arcFile', 'arcFileName');
    setupFileUpload('bankbookUpload', 'bankbookFile', 'bankbookFileName');
    setupFileUpload('cardUploadFront', 'cardFileFront', 'cardFileNameFront');
    setupFileUpload('cardUploadBack', 'cardFileBack', 'cardFileNameBack');

    // Back button
    document.getElementById('btnStep2Back').addEventListener('click', () => {
      // Save current state before going back
      formState.fullName = document.getElementById('fullName').value;
      formState.phone = document.getElementById('phoneNumber').value;
      formState.address = document.getElementById('installAddress').value;
      formState.installDate = document.getElementById('installDate').value;
      formState.notes = document.getElementById('additionalNotes').value;
      const pm = document.querySelector('input[name="paymentMethod"]:checked');
      if (pm) formState.paymentMethod = pm.value;
      
      renderStep1();
    });

    // Next button → validate & go to review
    document.getElementById('btnStep2Next').addEventListener('click', () => {
      const fullName = document.getElementById('fullName').value.trim();
      const phone = document.getElementById('phoneNumber').value.trim();
      const address = document.getElementById('installAddress').value.trim();
      const installDate = document.getElementById('installDate').value;
      const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
      const confirmCheck = document.getElementById('confirmCheck').checked;

      if (!fullName) { showToast('Please enter your full name.', 'error'); return; }
      if (!/^\d{6}-?\d{7}$/.test(arcNumber)) { showToast('Please enter a valid ARC number (e.g. 000000-0000000).', 'error'); return; }
      if (!/^010-?\d{3,4}-?\d{4}$/.test(phone)) { showToast('Please enter a valid Korean phone number (e.g. 010-1234-5678).', 'error'); return; }
      if (!address) { showToast('Please enter your installation address.', 'error'); return; }
      if (!installDate) { showToast('Please select a preferred installation date.', 'error'); return; }
      if (!paymentMethod) { showToast('Please select a payment method.', 'error'); return; }

      const pm = paymentMethod.value;
      if (pm === 'bank') {
        const bankbookFile = document.getElementById('bankbookFile').files[0];
        if (!bankbookFile) { showToast('Please upload your bank account book photo.', 'error'); return; }
        formState.bankbookFile = bankbookFile;
      } else {
        const cardFileFront = document.getElementById('cardFileFront').files[0];
        const cardFileBack = document.getElementById('cardFileBack').files[0];
        if (!cardFileFront) { showToast('Please upload the front photo of your card.', 'error'); return; }
        if (!cardFileBack) { showToast('Please upload the back photo of your card.', 'error'); return; }
        formState.cardFileFront = cardFileFront;
        formState.cardFileBack = cardFileBack;
      }

      const arcFile = document.getElementById('arcFile').files[0];
      if (!arcFile) { showToast('Please upload your ARC photo.', 'error'); return; }
      if (!confirmCheck) { showToast('Please confirm the terms before proceeding.', 'error'); return; }

      formState.fullName = fullName;
      formState.phone = phone;
      formState.address = address;
      formState.installDate = installDate;
      formState.paymentMethod = pm;
      formState.arcFile = arcFile;
      formState.notes = document.getElementById('additionalNotes').value;

      renderStep3();
    });
  }

  // ══════════════════════════════════════════════════════════
  //  STEP 3 — Review & Submit
  // ══════════════════════════════════════════════════════════
  function renderStep3() {
    const plan = formState.plan;
    const fee = parseInt(plan.monthlyFee.replace(/,/g, ''), 10);
    const planLabel = plan.type === 'internet' ? 'Internet Only + WiFi' : plan.tvTier + ' TV + WiFi';

    area.innerHTML = `
      ${renderStepProgress(3)}
      <div class="step-card">
        <div class="step-card-header">
          <h2>Step 3 — Review Your Application</h2>
          <p>Please verify all information below before submitting.</p>
        </div>
        <div class="step-card-body">
          <div class="review-section">
            <h3>📶 Plan Details</h3>
            <div class="review-grid">
              <div class="review-row"><span class="review-label">ISP</span><span class="review-value">${formState.isp}</span></div>
              <div class="review-row"><span class="review-label">Plan</span><span class="review-value">${plan.speed} — ${planLabel}</span></div>
              <div class="review-row"><span class="review-label">Monthly Fee</span><span class="review-value" style="color: var(--color-primary); font-size: 1.1em;">₩${fee.toLocaleString()}/mo</span></div>
              <div class="review-row"><span class="review-label">Installation Fee</span><span class="review-value">₩${plan.installationFee} (one-time)</span></div>
            </div>
          </div>

          <div class="review-section">
            <h3>👤 Customer Information</h3>
            <div class="review-grid">
              <div class="review-row"><span class="review-label">Full Name</span><span class="review-value">${formState.fullName}</span></div>
              
              
              <div class="review-row"><span class="review-label">Phone</span><span class="review-value">${formState.phone}</span></div>
              <div class="review-row"><span class="review-label">Address</span><span class="review-value">${formState.address}</span></div>
              <div class="review-row"><span class="review-label">Install Date</span><span class="review-value">${formState.installDate}</span></div>
              <div class="review-row"><span class="review-label">Payment</span><span class="review-value">${formState.paymentMethod === 'bank' ? '🏦 ' + window.__locAutoDebit : '💳 Credit / Debit Card'}</span></div>
              ${formState.paymentMethod === 'bank' ? `
                <div class="review-row"><span class="review-label">Bankbook Photo</span><span class="review-value" style="color: var(--color-success);">✓ ${formState.bankbookFile?.name || 'Uploaded'}</span></div>
              ` : `
                <div class="review-row"><span class="review-label">Card Photo (Front)</span><span class="review-value" style="color: var(--color-success);">✓ ${formState.cardFileFront?.name || 'Uploaded'}</span></div>
                <div class="review-row"><span class="review-label">Card Photo (Back)</span><span class="review-value" style="color: var(--color-success);">✓ ${formState.cardFileBack?.name || 'Uploaded'}</span></div>
              `}
              <div class="review-row"><span class="review-label">ARC Photo</span><span class="review-value" style="color: var(--color-success);">✓ ${formState.arcFile?.name || 'Uploaded'}</span></div>
              <div class="review-row"><span class="review-label">Notes</span><span class="review-value">${formState.notes || 'None'}</span></div>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <button type="button" id="btnStep3Back" class="btn btn-secondary btn-lg">← Edit Details</button>
          <button type="button" id="btnConfirmSubmit" class="btn btn-primary btn-lg">Confirm & Submit ✓</button>
        </div>
      </div>
    `;

    document.getElementById('btnStep3Back').addEventListener('click', () => {
      renderStep2();
    });

    document.getElementById('btnConfirmSubmit').addEventListener('click', async () => {
      const btn = document.getElementById('btnConfirmSubmit');
      btn.textContent = 'Submitting...';
      btn.disabled = true;

      const fd = new FormData();
      const plan = formState.plan;
      const planLabel = plan.type === 'internet' ? 'Internet Only + WiFi' : plan.tvTier + ' TV + WiFi';

      fd.append('isp', formState.isp);
      fd.append('plan_name', planLabel);
      fd.append('speed', plan.speed);
      fd.append('tv_tier', plan.type === 'bundle' ? plan.tvTier : '');
      fd.append('monthly_fee', plan.monthlyFee);
      fd.append('installation_fee', plan.installationFee);
      fd.append('wifi_router', 'Included');
      fd.append('customer_name', formState.fullName);
      fd.append('phone', formState.phone);
      fd.append('address', formState.address);
      fd.append('install_date', formState.installDate);
      fd.append('payment_method', formState.paymentMethod);
      fd.append('notes', formState.notes || '');

      if (formState.paymentMethod === 'bank') {
        fd.append('bank_info', 'Bank Account Book Provided');
        if (formState.bankbookFile) fd.append('bankbook_file', formState.bankbookFile);
      } else {
        fd.append('bank_info', 'Credit / Debit Card Photos Provided');
        if (formState.cardFileFront) fd.append('card_file_front', formState.cardFileFront);
        if (formState.cardFileBack) fd.append('card_file_back', formState.cardFileBack);
      }

      if (formState.arcFile) fd.append('arc_file', formState.arcFile);

      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          body: fd
        });
        const data = await res.json();
        if (data.success) {
          renderSuccess(data.orderId);
        } else {
          showToast('Failed to submit application. Please try again.', 'error');
          btn.textContent = 'Confirm & Submit ✓';
          btn.disabled = false;
        }
      } catch (err) {
        showToast('Network error. Please try again.', 'error');
        btn.textContent = 'Confirm & Submit ✓';
        btn.disabled = false;
      }
    });
  }

  // ══════════════════════════════════════════════════════════
  //  SUCCESS
  // ══════════════════════════════════════════════════════════
  function renderSuccess(orderId) {
    area.innerHTML = `
      <div class="success-message">
        <div class="success-icon">✅</div>
        <h2>Application Received!</h2>
        <p style="font-size: var(--font-size-lg); margin-bottom: var(--space-4);">
          Your order ID is: <strong style="color: var(--color-primary);">${orderId}</strong>
        </p>
        <p>Thank you for applying. We will review your application and contact you via phone or message shortly to confirm your installation schedule.</p>
        <div style="margin-top: var(--space-8);">
          <a href="index.html" class="btn btn-primary btn-lg">Return to Homepage</a>
        </div>
      </div>
    `;
  }
}
