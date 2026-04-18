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
  if (page === 'contact') initContactPage();
});

// ── Detect current page ──────────────────────────────────────
function detectPage() {
  const path = window.location.pathname;
  if (path.includes('plans')) {
    document.title = "요금제 - ConnectEase Korea";
    return 'plans';
  }
  if (path.includes('apply')) {
    document.title = "신청하기 - ConnectEase Korea";
    return 'apply';
  }
  if (path.includes('contact')) {
    document.title = "고객센터 - ConnectEase Korea";
    return 'contact';
  }
  document.title = "ConnectEase Korea - 인터넷 가입 사은품 비교";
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
  const popularBadge = isPopular ? `<div style="position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #ff8a00 0%, #ff5e00 100%); color: white; padding: 4px 20px; border-radius: 20px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 4px 12px rgba(255, 94, 0, 0.4); border: 2px solid white; z-index: 10; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 4px;">인기</div>` : '';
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
          ${plan.type === 'internet' ? '인터넷 단독' : '인터넷 + TV 결합'}
        </h3>
        <div style="margin-bottom: var(--space-4);">
          <span class="wifi-included-badge">📶 + WiFi 포함</span>
        </div>
        <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-2);">
          설치비: ₩${plan.installationFee}
        </p>
        <div class="product-card-footer">
          <div class="product-price">
            <span class="product-price-value">₩${plan.monthlyFee}<span class="product-price-suffix">/월</span></span>
          </div>
          <span class="btn btn-primary btn-sm">신청하기</span>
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
      grid.innerHTML = '<p class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 40px;">조건에 맞는 요금제를 찾을 수 없습니다.</p>';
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

// ── Contact Page ─────────────────────────────────────────────
function initContactPage() {
  // FAQ accordion is already handled by initFAQ()
  // Contact page is mostly static HTML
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
          <span>요금제 선택</span>
        </div>
        <div class="step-line ${step > 1 ? 'active' : ''}"></div>
        <div class="step-progress-item ${step > 2 ? 'done' : step === 2 ? 'active' : ''}">
          <div class="step-circle">${step > 2 ? '✓' : '2'}</div>
          <span>정보 입력</span>
        </div>
        <div class="step-line ${step > 2 ? 'active' : ''}"></div>
        <div class="step-progress-item ${step === 3 ? 'active' : ''}">
          <div class="step-circle">3</div>
          <span>신청 확인</span>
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
        if (file.size > 4 * 1024 * 1024) {
          showToast('파일 크기가 너무 큽니다. 최대 허용 용량은 4MB입니다.', 'error');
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
          <h2>1단계 — 요금제 선택</h2>
          <p>희망하시는 통신사와 요금제를 선택해주세요. 모든 요금제에는 WiFi 공유기가 포함되어 있습니다.</p>
        </div>
        <div class="step-card-body">
          <div class="form-group">
            <label class="form-label">희망 통신사 <span class="required">*</span></label>
            <select id="ispSelect" class="form-select" required>
              <option value="">통신사를 선택하세요</option>
              <option value="KT">KT (추천)</option>
              <option value="SK Broadband">SK Broadband</option>
              <option value="LG U+">LG U+</option>
            </select>
          </div>

          <div class="form-group" id="planGroup" style="display: none;">
            <label class="form-label">선택한 요금제 <span class="required">*</span></label>
            <select id="planSelect" class="form-select" required>
            </select>
          </div>

          <div id="priceDisplay" class="price-display-card" style="display:none">
            <div class="price-display-row">
              <span>월 요금 (부가세 포함)</span>
              <span id="displayMonthlyFee" class="price-display-amount"></span>
            </div>
            <div class="price-display-row">
              <span>설치비 (1회)</span>
              <span id="displayInstallFee" class="price-display-fee"></span>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <button type="button" id="btnStep1Next" class="btn btn-primary btn-lg" disabled>다음 단계로 →</button>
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
      displayMonthlyFee.textContent = '₩' + fee.toLocaleString() + '/월';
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
      planSelect.innerHTML = '<option value="">요금제를 선택하세요...</option>' +
        filtered.map(p => `
          <option value="${p.id}">
            ${p.speed} ${p.type === 'internet' ? '인터넷 단독' : '+ ' + p.tvTier + ' TV 결합'} + WiFi — ₩${p.monthlyFee}/월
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
        showToast('요금제를 먼저 선택해주세요.', 'error');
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

  // Localization Setup (Removed, Korean Only)
  let locAutoDebit = '은행 계좌 (자동이체)';
  let datePlaceholder = '연도-월-일';
  let fpLocale = 'ko';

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
        const l10nScript = document.createElement('script');
        l10nScript.src = `https://npmcdn.com/flatpickr/dist/l10n/${fpLocale}.js`;
        l10nScript.onload = () => initFlatpickr();
        document.head.appendChild(l10nScript);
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
          locale: window.flatpickr.l10ns[fpLocale]
        });
      }
    }
  }, 100);


    area.innerHTML = `
      ${renderStepProgress(2)}
      <div class="step-card">
        <div class="step-card-header">
          <h2>2단계 — 가입자 정보</h2>
          <p>정보를 정확하게 입력해 주세요. * 표시된 항목은 필수 입력 사항입니다.</p>
        </div>
        <form id="customerForm" class="step-card-body" novalidate>

          <div class="form-group">
            <label class="form-label">성함 <span class="required">*</span></label>
            <input type="text" id="fullName" class="form-input" required placeholder="성함을 입력하세요" value="${formState.fullName || ''}">
            <span class="form-hint">가입자 본인 이름을 정확히 입력하세요</span>
          </div>

          <div class="form-group">
            <label class="form-label">한국 휴대전화 번호 <span class="required">*</span></label>
            <input type="tel" id="phoneNumber" class="form-input" required placeholder="010-XXXX-XXXX" value="${formState.phone || ''}">
            <span class="form-hint">본인 명의의 010 번호여야 합니다</span>
          </div>

          <div class="form-group">
            <label class="form-label">설치 주소 <span class="required">*</span></label>
            <input type="text" id="installAddress" class="form-input" required placeholder="동, 호수를 포함한 상세 주소를 입력하세요" value="${formState.address || ''}">
            <span class="form-hint">정확한 설치를 위해 상세 주소가 필요합니다</span>
          </div>

          <div class="form-group">
            <label class="form-label">희망 설치 일자 <span class="required">*</span></label>
            <input type="date" id="installDate" class="form-input" required min="${minDateStr}" value="${formState.installDate || ''}">
            <span class="form-hint">오늘로부터 영업일 기준 최소 2일 이후부터 가능합니다</span>
          </div>

          <!-- Payment Method -->
          <div class="form-group">
            <label class="form-label">결제 수단 <span class="required">*</span></label>
            <div style="display: flex; flex-direction: column; gap: var(--space-3); margin-top: var(--space-2);">
              <label class="payment-option" style="display: flex; align-items: center; gap: var(--space-3); cursor: pointer; padding: var(--space-3) var(--space-4); border: 2px solid var(--color-border); border-radius: var(--radius-sm); transition: var(--transition-fast);">
                <input type="radio" name="paymentMethod" value="bank" style="width: auto; accent-color: var(--color-primary);" ${formState.paymentMethod === 'bank' ? 'checked' : ''}>
                <span style="font-weight: 500;" id="txtAutoDebit">은행 계좌 (자동이체)</span>
              </label>
              <label class="payment-option" style="display: flex; align-items: center; gap: var(--space-3); cursor: pointer; padding: var(--space-3) var(--space-4); border: 2px solid var(--color-border); border-radius: var(--radius-sm); transition: var(--transition-fast);">
                <input type="radio" name="paymentMethod" value="card" style="width: auto; accent-color: var(--color-primary);" ${formState.paymentMethod === 'card' ? 'checked' : ''}>
                <span style="font-weight: 500;">💳 신용 / 체크 카드</span>
              </label>
            </div>
            <div style="margin-top: 8px; font-size: 0.85rem; color: var(--color-primary); font-weight: 500;">
              본인 명의의 한국 은행 계좌 또는 신용/체크 카드여야 합니다
            </div>
          </div>

          <!-- Bank Account Fields -->
          <div id="bankFields" style="display: none; flex-direction: column; gap: var(--space-4);">
            <div class="form-group">
              <label class="form-label">통장 사본 업로드 <span class="required">*</span></label>
              <div class="form-file-upload" id="bankbookUpload">
                <input type="file" id="bankbookFile" accept=".jpg,.jpeg,.png,.pdf">
                <div class="upload-icon">📄</div>
                <p>클릭하여 업로드하거나 파일을 여기로 드래그하세요</p>
                <div class="file-types">허용 형식: JPG, PNG, PDF — 최대 10MB</div>
              </div>
              <span class="form-hint">성함과 계좌번호가 보이는 통장 사본 사진을 업로드해 주세요</span>
              <div id="bankbookFileName" class="arc-file-name" style="display:none;"></div>
            </div>
          </div>

          <!-- Card Fields -->
          <div id="cardFields" style="display: none; flex-direction: column; gap: var(--space-4);">
            <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
              <div>
                <label class="form-label">카드 앞면 사진 <span class="required">*</span></label>
                <div class="form-file-upload" id="cardUploadFront">
                  <input type="file" id="cardFileFront" accept=".jpg,.jpeg,.png,.pdf">
                  <div class="upload-icon">💳</div>
                  <p>클릭하여 업로드</p>
                </div>
                <span class="form-hint">카드의 앞면 사진을 선명하게 찍어서 업로드해 주세요</span>
                <div id="cardFileNameFront" class="arc-file-name" style="display:none;"></div>
              </div>
              <div>
                <label class="form-label">카드 뒷면 사진 <span class="required">*</span></label>
                <div class="form-file-upload" id="cardUploadBack">
                  <input type="file" id="cardFileBack" accept=".jpg,.jpeg,.png,.pdf">
                  <div class="upload-icon">💳</div>
                  <p>클릭하여 업로드</p>
                </div>
                <span class="form-hint">카드의 뒷면 사진을 선명하게 찍어서 업로드해 주세요</span>
                <div id="cardFileNameBack" class="arc-file-name" style="display:none;"></div>
              </div>
            </div>
          </div>



          <!-- Additional Notes -->
          <div class="form-group">
            <label class="form-label">추가 요청 사항 <span style="color: var(--color-text-muted);">(선택)</span></label>
            <var name="formStateNotes" value="${formState.notes || ''}"/>
            <textarea id="additionalNotes" class="form-textarea" rows="3" placeholder="특별히 요청하실 사항이 있다면 입력해 주세요...">${formState.notes || ''}</textarea>
          </div>

          <!-- Confirmation -->
          <div class="confirm-checkbox-area">
            <label class="confirm-label">
              <input type="checkbox" id="confirmCheck" required>
              <span>계약 조건을 모두 읽었으며, 계약 만료 전 해지 시 위약금이 발생할 수 있음을 이해합니다. 입력한 모든 정보는 사실과 다름없음을 확인합니다.</span>
            </label>
          </div>
        </form>
        <div class="step-actions">
          <button type="button" id="btnStep2Back" class="btn btn-secondary btn-lg">← 이전</button>
          <button type="button" id="btnStep2Next" class="btn btn-primary btn-lg">신청서 검토하기 →</button>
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

      if (!fullName) { showToast('성함을 입력해 주세요.', 'error'); return; }
      if (!/^010-?\d{3,4}-?\d{4}$/.test(phone)) { showToast('유효한 한국 휴대전화 번호를 입력해 주세요 (예: 010-1234-5678).', 'error'); return; }
      if (!address) { showToast('설치 주소를 입력해 주세요.', 'error'); return; }
      if (!installDate) { showToast('희망 설치 일자를 선택해 주세요.', 'error'); return; }
      if (!paymentMethod) { showToast('결제 수단을 선택해 주세요.', 'error'); return; }

      const pm = paymentMethod.value;
      if (pm === 'bank') {
        const bankbookFile = document.getElementById('bankbookFile').files[0];
        if (!bankbookFile) { showToast('통장 사본 사본 사진을 업로드해 주세요.', 'error'); return; }
        formState.bankbookFile = bankbookFile;
      } else {
        const cardFileFront = document.getElementById('cardFileFront').files[0];
        const cardFileBack = document.getElementById('cardFileBack').files[0];
        if (!cardFileFront) { showToast('카드 앞면 사진을 업로드해 주세요.', 'error'); return; }
        if (!cardFileBack) { showToast('카드 뒷면 사진을 업로드해 주세요.', 'error'); return; }
        formState.cardFileFront = cardFileFront;
        formState.cardFileBack = cardFileBack;
      }

      if (!confirmCheck) { showToast('진행을 위해 약관 동의를 체크해 주세요.', 'error'); return; }

      formState.fullName = fullName;
      formState.phone = phone;
      formState.address = address;
      formState.installDate = installDate;
      formState.paymentMethod = pm;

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
    const planLabel = plan.type === 'internet' ? '인터넷 전용 + 와이파이' : plan.tvTier + ' TV + 와이파이';

    area.innerHTML = `
      ${renderStepProgress(3)}
      <div class="step-card">
        <div class="step-card-header">
          <h2>3단계 — 신청 정보 확인</h2>
          <p>제출하시기 전에 아래 정보를 다시 한번 확인해 주세요.</p>
        </div>
        <div class="step-card-body">
          <div class="review-section">
            <h3>📶 요금제 상세</h3>
            <div class="review-grid">
              <div class="review-row"><span class="review-label">통신사</span><span class="review-value">${formState.isp}</span></div>
              <div class="review-row"><span class="review-label">요금제</span><span class="review-value">${plan.speed} — ${planLabel}</span></div>
              <div class="review-row"><span class="review-label">월 요금</span><span class="review-value" style="color: var(--color-primary); font-size: 1.1em;">₩${fee.toLocaleString()}/월</span></div>
              <div class="review-row"><span class="review-label">설치비</span><span class="review-value">₩${plan.installationFee} (1회)</span></div>
            </div>
          </div>

          <div class="review-section">
            <h3>👤 가입자 정보</h3>
            <div class="review-grid">
              <div class="review-row"><span class="review-label">성함</span><span class="review-value">${formState.fullName}</span></div>
              
              
              <div class="review-row"><span class="review-label">전화번호</span><span class="review-value">${formState.phone}</span></div>
              <div class="review-row"><span class="review-label">설치 주소</span><span class="review-value">${formState.address}</span></div>
              <div class="review-row"><span class="review-label">설치 희망일</span><span class="review-value">${formState.installDate}</span></div>
              <div class="review-row"><span class="review-label">결제 수단</span><span class="review-value">${formState.paymentMethod === 'bank' ? '🏦 은행 계좌 (자동이체)' : '💳 신용 / 체크 카드'}</span></div>
              ${formState.paymentMethod === 'bank' ? `
                <div class="review-row"><span class="review-label">통장 사본</span><span class="review-value" style="color: var(--color-success);">✓ 업로드 완료 (${formState.bankbookFile?.name || 'File'})</span></div>
              ` : `
                <div class="review-row"><span class="review-label">카드 앞면</span><span class="review-value" style="color: var(--color-success);">✓ 업로드 완료 (${formState.cardFileFront?.name || 'File'})</span></div>
                <div class="review-row"><span class="review-label">카드 뒷면</span><span class="review-value" style="color: var(--color-success);">✓ 업로드 완료 (${formState.cardFileBack?.name || 'File'})</span></div>
              `}

              <div class="review-row"><span class="review-label">추가 메모</span><span class="review-value">${formState.notes || '없음'}</span></div>
            </div>
          </div>
        </div>
        <div class="step-actions">
          <button type="button" id="btnStep3Back" class="btn btn-secondary btn-lg">← 정보 수정</button>
          <button type="button" id="btnConfirmSubmit" class="btn btn-primary btn-lg">신청 완료 접수 ✓</button>
        </div>
      </div>
    `;

    document.getElementById('btnStep3Back').addEventListener('click', () => {
      renderStep2();
    });

    document.getElementById('btnConfirmSubmit').addEventListener('click', async () => {
      const btn = document.getElementById('btnConfirmSubmit');
      btn.textContent = '제출 중...';
      btn.disabled = true;

      const fd = new FormData();
      const plan = formState.plan;
      const planLabel = plan.type === 'internet' ? '인터넷 전용 + 와이파이' : plan.tvTier + ' TV + 와이파이';

      fd.append('isp', formState.isp);
      fd.append('plan_name', planLabel);
      fd.append('speed', plan.speed);
      fd.append('tv_tier', plan.type === 'bundle' ? plan.tvTier : '');
      fd.append('monthly_fee', plan.monthlyFee);
      fd.append('installation_fee', plan.installationFee);
      fd.append('wifi_router', '포함');
      fd.append('customer_name', formState.fullName);
      fd.append('phone', formState.phone);
      fd.append('address', formState.address);
      fd.append('install_date', formState.installDate);
      fd.append('payment_method', formState.paymentMethod);
      fd.append('notes', formState.notes || '');

      if (formState.paymentMethod === 'bank') {
        fd.append('bank_info', '통장 사본 제공됨');
        if (formState.bankbookFile) fd.append('bankbook_file', formState.bankbookFile);
      } else {
        fd.append('bank_info', '신용/체크 카드 사진 제공됨');
        if (formState.cardFileFront) fd.append('card_file_front', formState.cardFileFront);
        if (formState.cardFileBack) fd.append('card_file_back', formState.cardFileBack);
      }



      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          body: fd
        });
        const data = await res.json();
        if (data.success) {
          renderSuccess(data.orderId);
        } else {
          const errorMsg = data.error || '신청서 제출에 실패했습니다.';
          showToast(errorMsg + ' 다시 시도해 주세요.', 'error');
          btn.textContent = '신청 완료 접수 ✓';
          btn.disabled = false;
        }
      } catch (err) {
        showToast('네트워크 오류: ' + err.message + '. 다시 시도해 주세요.', 'error');
        btn.textContent = '신청 완료 접수 ✓';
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
        <h2>신청이 완료되었습니다!</h2>
        <p style="font-size: var(--font-size-lg); margin-bottom: var(--space-4);">
          주문 번호: <strong style="color: var(--color-primary);">${orderId}</strong>
        </p>
        <p>신청해 주셔서 감사합니다. 담당자가 신청 내용을 검토한 후, 설치 일정 확정을 위해 곧 전화 또는 메시지로 연락드리겠습니다.</p>
        <div style="margin-top: var(--space-8);">
          <a href="index.html" class="btn btn-primary btn-lg">홈페이지로 돌아가기</a>
        </div>
      </div>
    `;
  }
}
