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
  let tvBadge = '';
  if (plan.type === 'bundle') {
    tvBadge = `<div class="plan-card-tv-badge" title="${TV_TIER_DESC[plan.tvTier]}">📺 ${plan.tvTier} TV</div>`;
  }

  return `
    <a href="apply.html?isp=${encodeURIComponent(plan.provider)}&plan=${plan.id}" class="product-card" id="card-${plan.id}">
      ${tvBadge}
      <div class="product-card-body" style="padding-top: var(--space-4);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-2);">
          <span class="product-brand">${plan.provider}</span>
          <span class="speed-badge">${plan.speed}</span>
        </div>
        <h3 class="product-card-name" style="margin-bottom: var(--space-4);">${plan.type === 'internet' ? 'Internet Only' : 'Internet + TV Bundle'}</h3>
        <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-2);">
          Installation Fee: ${plan.installationFee} won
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

// ── Apply Page Logic ─────────────────────────────────────────
function initApplyPage() {
  const area = document.getElementById('orderFormArea');
  if (!area) return;

  const urlParams = new URLSearchParams(window.location.search);
  const selectedIsp = urlParams.get('isp');
  const selectedPlanId = urlParams.get('plan');

  renderStep1();

  function renderStep1() {
    area.innerHTML = `
      <form id="step1Form" class="order-form">
        <h2 class="form-title">Application Form</h2>
        <p class="form-subtitle">Please enter your details accurately. Your ARC and Bank Account must be strictly under the same name.</p>
        
        <div class="form-grid">
          <!-- ISP & Plan -->
          <div class="form-group full-width">
            <label>Preferred ISP</label>
            <select id="ispSelect" name="isp" required class="form-control">
              <option value="">Select an Internet Service Provider</option>
              <option value="KT">KT</option>
              <option value="SK Broadband">SK Broadband</option>
              <option value="LG U+">LG U+</option>
            </select>
          </div>

          <div class="form-group full-width" id="planGroup" style="display: none;">
            <label>Selected Plan</label>
            <select id="planSelect" name="planId" required class="form-control">
              <!-- Populated dynamically -->
            </select>
          </div>

          <!-- Add WiFi Router -->
          <div class="form-group full-width" id="wifiGroup" style="display: none;">
            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
              <input type="checkbox" id="addWifi" name="addWifi" style="width: auto;">
              Add WiFi Router (+₩1,100/mo)
            </label>
          </div>

          <!-- Price Display -->
          <div class="form-group full-width order-summary-box" id="priceDisplay" style="display: none; background: var(--color-bg-alt); padding: var(--space-4); border-radius: var(--radius-sm); margin-bottom: var(--space-4);">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>Monthly Fee:</span>
              <strong id="displayMonthlyFee" style="font-size: 1.1em; color: var(--color-primary);">₩0</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Installation Fee (One-time):</span>
              <strong id="displayInstallFee">₩36,300</strong>
            </div>
          </div>

          <!-- Personal Details -->
          <h3 class="form-section-title full-width">Personal Information</h3>
          <div class="form-group">
            <label>Full Name (Exactly as on ARC)</label>
            <input type="text" name="customer_name" required class="form-control" placeholder="YOUR FULL NAME">
          </div>
          <div class="form-group">
            <label>Nationality</label>
            <input type="text" name="nationality" required class="form-control" placeholder="e.g. USA">
          </div>
          <div class="form-group">
            <label>Alien Registration Card (ARC) Number</label>
            <input type="text" name="arc_number" required class="form-control" placeholder="000000-0000000">
          </div>
          <div class="form-group">
            <label>Korean Phone Number</label>
            <input type="tel" name="phone" required class="form-control" placeholder="010-XXXX-XXXX">
          </div>
          <div class="form-group">
            <label>Korean Bank Account Number</label>
            <input type="text" name="bank_info" required class="form-control" placeholder="Bank Name & Number">
          </div>
          <div class="form-group full-width">
            <label>Upload ARC Picture (Front)</label>
            <input type="file" name="arc_file" required class="form-control" accept="image/*">
          </div>

          <!-- Installation Details -->
          <h3 class="form-section-title full-width">Installation Details</h3>
          <div class="form-group full-width">
            <label>Installation Address</label>
            <input type="text" name="address" required class="form-control" placeholder="Full address including unit/apartment number">
          </div>
          <div class="form-group">
            <label>Preferred Installation Date</label>
            <input type="date" name="install_date" required class="form-control">
          </div>
          <div class="form-group full-width">
            <label>Additional Notes (Optional)</label>
            <textarea name="notes" class="form-control" rows="3" placeholder="Any special instructions..."></textarea>
          </div>
          
          <div class="form-group full-width">
            <label class="terms-label" style="display: flex; align-items: flex-start; gap: var(--space-2); cursor: pointer; margin-top: var(--space-4);">
              <input type="checkbox" required name="agree" style="margin-top: 4px;">
              <span style="font-size: var(--font-size-sm); color: var(--color-text-secondary); line-height: 1.5;">
                I confirm that I have read the contract terms, and I understand that an early termination fee will be applied if I cancel within the mandatory period. My ARC and Bank Account numbers are completely accurate.
              </span>
            </label>
          </div>

          <div class="form-group full-width form-actions" style="margin-top: var(--space-6);">
            <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;">Review Application</button>
          </div>
        </div>
      </form>
    `;

    const ispSelect = document.getElementById('ispSelect');
    const planSelect = document.getElementById('planSelect');
    const planGroup = document.getElementById('planGroup');
    const wifiGroup = document.getElementById('wifiGroup');
    const addWifi = document.getElementById('addWifi');
    const priceDisplay = document.getElementById('priceDisplay');
    const displayMonthlyFee = document.getElementById('displayMonthlyFee');
    const displayInstallFee = document.getElementById('displayInstallFee');

    function updatePriceDisplay() {
      const selectedPlanIdLocal = planSelect.value;
      if (!selectedPlanIdLocal) {
        priceDisplay.style.display = 'none';
        return;
      }
      const plan = PLANS.find(p => p.id === selectedPlanIdLocal);
      if (!plan) return;

      let baseMonthly = parseInt(plan.monthlyFee.replace(/,/g, ''), 10);
      if (addWifi.checked) baseMonthly += 1100;
      
      displayMonthlyFee.textContent = '₩' + baseMonthly.toLocaleString();
      displayInstallFee.textContent = '₩' + plan.installationFee;
      priceDisplay.style.display = 'block';
    }

    ispSelect.addEventListener('change', () => {
      const isp = ispSelect.value;
      if (!isp) {
        planGroup.style.display = 'none';
        wifiGroup.style.display = 'none';
        priceDisplay.style.display = 'none';
        return;
      }
      
      const filtered = PLANS.filter(p => p.provider === isp);
      planSelect.innerHTML = '<option value="">Choose a plan...</option>' + 
        filtered.map(p => `
          <option value="${p.id}">
            ${p.speed} ${p.type === 'internet' ? 'Internet Only' : '+ ' + p.tvTier + ' TV'} — ₩${p.monthlyFee}/mo
          </option>`).join('');
      
      planGroup.style.display = 'block';
      wifiGroup.style.display = 'block';
      updatePriceDisplay();
    });

    planSelect.addEventListener('change', updatePriceDisplay);
    addWifi.addEventListener('change', updatePriceDisplay);

    if (selectedIsp && selectedPlanId) {
      ispSelect.value = selectedIsp;
      ispSelect.dispatchEvent(new Event('change'));
      planSelect.value = selectedPlanId;
      planSelect.dispatchEvent(new Event('change'));
    }

    const lang = document.documentElement.lang || 'en';
    const ERRORS = {
      en: { arc: 'Please enter a valid ARC number (e.g. 000000-0000000).', phone: 'Please enter a valid Korean phone number (e.g. 010-1234-5678).', bank: 'Please enter a valid bank name and account number.', plan: 'Please select a valid plan.', submit: 'Failed to submit application. Please try again.', network: 'Network error. Please try again.' },
      kr: { arc: '올바른 외국인 등록번호를 입력해주세요 (예: 000000-0000000).', phone: '올바른 한국 휴대전화 번호를 입력해주세요 (예: 010-1234-5678).', bank: '올바른 은행명과 계좌번호를 입력해주세요.', plan: '유효한 요금제를 선택해주세요.', submit: '신청서 제출에 실패했습니다. 다시 시도해주세요.', network: '네트워크 오류가 발생했습니다. 다시 시도해주세요.' },
      th: { arc: 'โปรดระบุหมายเลข ARC ที่ถูกต้อง (เช่น 000000-0000000)', phone: 'โปรดระบุเบอร์โทรศัพท์เกาหลีที่ถูกต้อง (เช่น 010-1234-5678)', bank: 'โปรดระบุชื่อธนาคารและหมายเลขบัญชีที่ถูกต้อง', plan: 'โปรดเลือกแพ็กเกจที่ถูกต้อง', submit: 'ไม่สามารถส่งใบสมัครได้ โปรดลองอีกครั้ง', network: 'เกิดข้อผิดพลาดของเครือข่าย โปรดลองอีกครั้ง' },
      vi: { arc: 'Vui lòng nhập số thẻ ARC hợp lệ (ví dụ: 000000-0000000).', phone: 'Vui lòng nhập số điện thoại Hàn Quốc hợp lệ (ví dụ: 010-1234-5678).', bank: 'Vui lòng nhập tên ngân hàng và số tài khoản hợp lệ.', plan: 'Vui lòng chọn một gói cước hợp lệ.', submit: 'Không thể gửi đơn đăng ký. Vui lòng thử lại.', network: 'Lỗi mạng. Vui lòng thử lại.' },
      cn: { arc: '请输入有效的外国人登陆证号码 (例如: 000000-0000000)。', phone: '请输入有效的韩国手机号码 (例如: 010-1234-5678)。', bank: '请输入有效的银行名称和账号。', plan: '请选择有效的套餐。', submit: '申请提交失败。请重试。', network: '网络错误。请重试。' },
      ar: { arc: 'يرجى إدخال رقم تسجيل أجنبي (ARC) صحيح (مثال: 000000-0000000).', phone: 'يرجى إدخال رقم هاتف كوري صحيح (مثال: 010-1234-5678).', bank: 'يرجى إدخال اسم بنك ورقم حساب صحيحين.', plan: 'يرجى تحديد باقة صحيحة.', submit: 'فشل في إرسال الطلب. يرجى المحاولة مرة أخرى.', network: 'خطأ في الشبكة. يرجى المحاولة مرة أخرى.' }
    };
    const t = (key) => (ERRORS[lang] || ERRORS['en'])[key];

    document.getElementById('step1Form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      
      const arc = fd.get('arc_number');
      if (!/^d{6}-?d{7}$/.test(arc)) {
        showToast(t('arc'), 'error');
        return;
      }

      const phone = fd.get('phone');
      if (!/^010-?d{3,4}-?d{4}$/.test(phone)) {
        showToast(t('phone'), 'error');
        return;
      }

      const bank = fd.get('bank_info');
      if (bank.trim().length < 5) {
        showToast(t('bank'), 'error');
        return;
      }

      const planId = fd.get('planId');
      const planInfo = PLANS.find(p => p.id === planId);
      
      if (!planInfo) {
        showToast(t('plan'), 'error');
        return;
      }

      let baseMonthly = parseInt(planInfo.monthlyFee.replace(/,/g, ''), 10);
      const isWifiAdded = fd.get('addWifi') ? 'Yes' : 'No';
      if (isWifiAdded === 'Yes') baseMonthly += 1100;

      fd.append('plan_name', planInfo.type === 'internet' ? 'Internet Only' : 'Internet + ' + planInfo.tvTier + ' TV');
      fd.append('speed', planInfo.speed);
      fd.append('tv_tier', planInfo.type === 'bundle' ? planInfo.tvTier : '');
      fd.append('installation_fee', planInfo.installationFee);
      fd.append('monthly_fee', baseMonthly.toLocaleString());
      fd.append('wifi_router', isWifiAdded);

      renderStep2(fd);
    });
  }

  function renderStep2(formDataObj) {
    area.innerHTML = `
      <div class="review-box">
        <h2 class="form-title" style="margin-bottom: var(--space-6);">Review Details</h2>
        
        <div class="summary-section">
          <h3 style="margin-bottom: var(--space-4); color: var(--color-primary); border-bottom: 2px solid var(--color-border); padding-bottom: 8px;">Application Summary</h3>
          <ul class="summary-list">
            <li><strong>ISP:</strong> ${formDataObj.get('isp')}</li>
            <li><strong>Plan:</strong> ${formDataObj.get('plan_name')} (${formDataObj.get('speed')})</li>
            <li><strong>WiFi Router Added:</strong> ${formDataObj.get('wifi_router')}</li>
            <li><strong>Monthly Fee:</strong> ₩${formDataObj.get('monthly_fee')}</li>
            <li><strong>Installation Fee:</strong> ₩${formDataObj.get('installation_fee')}</li>
            <li><strong>Name:</strong> ${formDataObj.get('customer_name')}</li>
            <li><strong>Nationality:</strong> ${formDataObj.get('nationality')}</li>
            <li><strong>ARC Number:</strong> ${formDataObj.get('arc_number')}</li>
            <li><strong>Phone:</strong> ${formDataObj.get('phone')}</li>
            <li><strong>Address:</strong> ${formDataObj.get('address')}</li>
            <li><strong>Install Date:</strong> ${formDataObj.get('install_date')}</li>
            <li><strong>Bank Info:</strong> ${formDataObj.get('bank_info')}</li>
            <li><strong>Notes:</strong> ${formDataObj.get('notes') || 'None'}</li>
          </ul>
        </div>
        
        <div class="form-actions" style="margin-top: var(--space-6); display: flex; gap: var(--space-4);">
          <button id="btnBack" class="btn btn-secondary btn-lg" style="flex:1;">Edit Details</button>
          <button id="btnConfirm" class="btn btn-primary btn-lg" style="flex:2;">Confirm & Submit</button>
        </div>
      </div>
    `;

    document.getElementById('btnBack').addEventListener('click', () => {
      area.innerHTML = '';
      initApplyPage();
    });

    document.getElementById('btnConfirm').addEventListener('click', async () => {
      const btn = document.getElementById('btnConfirm');
      btn.textContent = 'Submitting...';
      btn.disabled = true;

      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          body: formDataObj
        });
        const data = await res.json();
        if (data.success) {
          renderSuccess(data.orderId);
        } else {
          showToast(t('submit'), 'error');
          btn.textContent = 'Confirm & Submit';
          btn.disabled = false;
        }
      } catch (err) {
        showToast(t('network'), 'error');
        btn.textContent = 'Confirm & Submit';
        btn.disabled = false;
      }
    });
  }

  function renderSuccess(orderId) {
    area.innerHTML = `
      <div class="success-box text-center" style="padding: var(--space-10) var(--space-4);">
        <div style="font-size: 64px; margin-bottom: var(--space-4);">✅</div>
        <h2 style="font-size: var(--font-size-2xl); color: var(--color-primary); margin-bottom: var(--space-2);">Application Received!</h2>
        <p style="font-size: var(--font-size-lg); color: var(--color-text-secondary); margin-bottom: var(--space-6);">
          Your order ID is: <strong>${orderId}</strong>
        </p>
        <p style="margin-bottom: var(--space-6);">
          Thank you for applying. We will review your application and contact you via phone or message shortly to confirm your installation schedule.
        </p>
        <a href="index.html" class="btn btn-primary">Return to Homepage</a>
      </div>
    `;
  }
}
