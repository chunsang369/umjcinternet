// ============================================================
// ConnectEase Korea — Main Application JavaScript (V3 STABLE - SYNCED UI)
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
    setTimeout(() => toast.classList.remove('show'), 5000);
}

// ── Product Card Rendering ───────────────────────────────────
function renderPlanCard(plan) {
    const isPopular = plan.speed === '500Mbps' && (plan.type === 'internet' || (plan.type === 'bundle' && plan.tvTier === 'Economy'));
    const popularBadge = isPopular ? `<div class="popular-badge">Popular</div>` : '';
    const extraClass = isPopular ? "product-card-popular" : "";
    const tvLabel = plan.type === 'bundle' ? `<div class="tv-tier-tag">📺 ${plan.tvTier} TV</div>` : '';

    return `
    <a href="apply.html?isp=${encodeURIComponent(plan.provider)}&plan=${plan.id}" class="product-card ${extraClass}">
      ${popularBadge}
      <div class="product-card-body">
        <div class="product-card-header">
          <span class="product-brand">${plan.provider}</span>
          <div class="speed-area">
            <span class="speed-badge">${plan.speed}</span>
            ${tvLabel}
          </div>
        </div>
        <h3 class="product-card-name">${plan.type === 'internet' ? 'Internet Only' : 'Internet + TV Bundle'}</h3>
        <div class="wifi-area"><span class="wifi-included-badge">📶 + WiFi Included</span></div>
        <p class="install-fee-hint">Installation Fee: ₩${plan.installationFee}</p>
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

function initPlansPage() {
    const grid = document.getElementById('productsGrid');
    const catFilters = document.getElementById('categoryFilters');
    const typeFilters = document.getElementById('typeFilters');
    if (!grid || !catFilters || !typeFilters) return;
    function render() {
        const activeProvider = document.querySelector('#categoryFilters .filter-btn.active').dataset.filter;
        const activeType = document.querySelector('#typeFilters .filter-btn.active').dataset.filter;
        const filtered = PLANS.filter(p => (activeProvider === 'all' || p.provider === activeProvider) && (activeType === 'all' || p.type === activeType));
        grid.innerHTML = filtered.length ? filtered.map(renderPlanCard).join('') : '<p class="no-results">No plans found.</p>';
    }
    [catFilters, typeFilters].forEach(c => c.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-btn')) {
            c.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            render();
        }
    }));
    render();
}

function initApplyPage() {
    const area = document.getElementById('orderFormArea');
    if (!area) return;

    const urlParams = new URLSearchParams(window.location.search);
    let formState = {
        isp: urlParams.get('isp'),
        planId: urlParams.get('plan')
    };

    renderStep1();

    function renderProgress(step) {
        return `
            <div class="apply-progress">
                <div class="progress-step ${step >= 1 ? 'active' : ''}">
                    <div class="step-number">1</div>
                    <div class="step-label">Plan</div>
                </div>
                <div class="progress-line"></div>
                <div class="progress-step ${step >= 2 ? 'active' : ''}">
                    <div class="step-number">2</div>
                    <div class="step-label">Information</div>
                </div>
                <div class="progress-line"></div>
                <div class="progress-step ${step >= 3 ? 'active' : ''}">
                    <div class="step-number">3</div>
                    <div class="step-label">Review</div>
                </div>
            </div>
        `;
    }

    function renderStep1() {
        area.innerHTML = `
      ${renderProgress(1)}
      <div class="step-card reveal visible">
        <div class="step-card-header">
            <h2>Step 1 — Select Your Plan</h2>
            <p>Choose your internet service provider and plan. All plans include WiFi router.</p>
        </div>
        <div class="step-card-body">
            <div class="form-group">
                <label class="form-label">Preferred ISP *</label>
                <select id="ispSelect" class="form-select">
                    <option value="">Select an Internet Service Provider</option>
                    <option value="KT" ${formState.isp === 'KT' ? 'selected' : ''}>KT</option>
                    <option value="SK Broadband" ${formState.isp === 'SK Broadband' ? 'selected' : ''}>SK Broadband</option>
                    <option value="LG U+" ${formState.isp === 'LG U+' ? 'selected' : ''}>LG U+</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Available Plans *</label>
                <select id="planSelect" class="form-select"></select>
            </div>
            <div id="priceDisplay" class="price-display-card" style="display:none">
                <div id="displayMonthlyFee" class="price-display-amount"></div>
                <div id="displayInstallFee" class="install-fee-hint"></div>
            </div>
            <div class="step-actions">
                <button id="btnStep1Next" class="btn btn-primary btn-lg" disabled>Next Step →</button>
            </div>
        </div>
      </div>
    `;

        const ispS = document.getElementById('ispSelect');
        const planS = document.getElementById('planSelect');
        const priceD = document.getElementById('priceDisplay');
        const nextB = document.getElementById('btnStep1Next');

        function updatePlans() {
            const isp = ispS.value;
            if (!isp) { planS.innerHTML = ''; priceD.style.display = 'none'; nextB.disabled = true; return; }
            const filtered = PLANS.filter(p => p.provider === isp);
            planS.innerHTML = filtered.map(p => `<option value="${p.id}" ${formState.planId === p.id ? 'selected' : ''}>${p.speed} - ${p.monthlyFee}/mo</option>`).join('');
            updatePrice();
        }

        function updatePrice() {
            const plan = PLANS.find(p => p.id === planS.value);
            if (plan) {
                document.getElementById('displayMonthlyFee').textContent = '₩' + plan.monthlyFee + '/month';
                document.getElementById('displayInstallFee').textContent = 'Installation Fee: ₩' + plan.installationFee;
                priceD.style.display = 'block'; nextB.disabled = false;
            }
        }

        ispS.addEventListener('change', updatePlans);
        planS.addEventListener('change', updatePrice);
        if (formState.isp) updatePlans();
        nextB.addEventListener('click', () => {
            formState.isp = ispS.value;
            formState.planId = planS.value;
            formState.plan = PLANS.find(p => p.id === planS.value);
            renderStep2();
        });
    }

    function renderStep2() {
        area.innerHTML = `
      ${renderProgress(2)}
      <div class="step-card reveal visible">
        <div class="step-card-header">
            <h2>Step 2 — Customer Info</h2>
            <p>Provide your delivery and payment details safely. We encrypt all data.</p>
        </div>
        <div class="step-card-body">
            <div class="form-group"><label class="form-label">Full Name *</label><input type="text" id="fullName" class="form-input" value="${formState.fullName || ''}" placeholder="As shown on your ARC"></div>
            <div class="form-group"><label class="form-label">Phone (010...) *</label><input type="tel" id="phone" class="form-input" value="${formState.phone || ''}" placeholder="010-1234-5678"></div>
            <div class="form-group"><label class="form-label">Address *</label><input type="text" id="address" class="form-input" value="${formState.address || ''}" placeholder="Detailed address for installation"></div>
            <div class="form-group"><label class="form-label">Preferred Date *</label><input type="date" id="installDate" class="form-input" value="${formState.installDate || ''}"></div>
            <div class="form-group">
                <label class="form-label">Payment Method *</label>
                <div style="display:flex; gap:24px; padding: var(--space-2) 0;">
                    <label style="display:flex; align-items:center; gap:8px;"><input type="radio" name="payMethod" value="bank" ${formState.paymentMethod === 'bank' ? 'checked' : ''}> Bank Account</label>
                    <label style="display:flex; align-items:center; gap:8px;"><input type="radio" name="payMethod" value="card" ${formState.paymentMethod === 'card' ? 'checked' : ''}> Credit/Debit Card</label>
                </div>
            </div>
            <div class="form-group"><label class="form-label">ARC Side 1 (JPG/PNG < 4MB) *</label><input type="file" id="fileArc"></div>
            <div class="form-group"><label class="form-label">Bankbook/Card Side 1 *</label><input type="file" id="fileExtra"></div>
            <div class="step-actions">
                <button id="btnStep2Back" class="btn btn-secondary btn-lg">Back</button>
                <button id="btnStep2Next" class="btn btn-primary btn-lg">Review Information →</button>
            </div>
        </div>
      </div>
    `;

        document.getElementById('btnStep2Back').addEventListener('click', renderStep1);
        document.getElementById('btnStep2Next').addEventListener('click', () => {
            const f = document.getElementById('fullName').value;
            const p = document.getElementById('phone').value;
            const a = document.getElementById('address').value;
            const d = document.getElementById('installDate').value;
            const pm = document.querySelector('input[name="payMethod"]:checked')?.value;
            const arc = document.getElementById('fileArc').files[0];
            const ext = document.getElementById('fileExtra').files[0];

            if (!f || !p || !a || !d || !pm || !arc || !ext) { showToast('Please fill all required fields and upload files.', 'error'); return; }
            
            if ((arc.size + ext.size) > 4.5 * 1024 * 1024) {
               showToast('Total file size is too large. Please use smaller files (< 4MB total).', 'error');
               return;
            }

            formState = { ...formState, fullName: f, phone: p, address: a, installDate: d, paymentMethod: pm, arcFile: arc, extraFile: ext };
            renderStep3();
        });
    }

    function renderStep3() {
        area.innerHTML = `
      ${renderProgress(3)}
      <div class="step-card reveal visible">
        <div class="step-card-header">
            <h2>Step 3 — Review & Submit</h2>
            <p>Double check your information before final submission.</p>
        </div>
        <div class="step-card-body">
            <div class="review-grid">
               <p><strong>ISP:</strong> ${formState.isp}</p>
               <p><strong>Plan:</strong> ${formState.plan.speed}</p>
               <p><strong>Name:</strong> ${formState.fullName}</p>
               <p><strong>Phone:</strong> ${formState.phone}</p>
               <p><strong>Payment:</strong> ${formState.paymentMethod}</p>
            </div>
            <div class="step-actions">
                <button id="btnStep3Back" class="btn btn-secondary btn-lg">Edit Details</button>
                <button id="btnSubmit" class="btn btn-primary btn-lg">Submit Application ✓</button>
            </div>
        </div>
      </div>
    `;

        document.getElementById('btnStep3Back').addEventListener('click', renderStep2);
        document.getElementById('btnSubmit').addEventListener('click', async () => {
            const b = document.getElementById('btnSubmit');
            b.disabled = true; b.textContent = 'Submitting Application...';
            
            const fd = new FormData();
            fd.append('isp', formState.isp);
            fd.append('plan_name', formState.plan.speed);
            fd.append('customer_name', formState.fullName);
            fd.append('phone', formState.phone);
            fd.append('address', formState.address);
            fd.append('install_date', formState.installDate);
            fd.append('payment_method', formState.paymentMethod);
            fd.append('arc_file', formState.arcFile);
            if (formState.paymentMethod === 'bank') fd.append('bankbook_file', formState.extraFile);
            else fd.append('card_file_front', formState.extraFile);

            try {
                const res = await fetch('/api/orders', { method: 'POST', body: fd });
                const data = await res.json();
                if (data.success) {
                   area.innerHTML = `
                   <div class="success-card reveal visible" style="padding: var(--space-20); text-align:center;">
                        <h2 style="font-size: 3rem; margin-bottom: var(--space-6);">🎉 Success!</h2>
                        <p style="font-size: 1.25rem; margin-bottom: var(--space-8);">Your application (${data.orderId}) has been received successfully. We will contact you shortly.</p>
                        <a href="index.html" class="btn btn-primary btn-lg">Return Home</a>
                   </div>`;
                } else {
                   showToast('[서버에러확인]: ' + (data.error || 'Empty Error'), 'error');
                   b.disabled = false; b.textContent = 'Submit Application ✓';
                }
            } catch (err) {
                showToast('[심각한에러/네트워크오류]: ' + err.message, 'error');
                b.disabled = false; b.textContent = 'Submit Application ✓';
            }
        });
    }
}
