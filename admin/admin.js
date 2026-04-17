// ══════════════════════════════════════════════════════════
// ConnectEase Korea — Admin Dashboard JavaScript
// ══════════════════════════════════════════════════════════

let allOrders = [];
let currentEditId = null;
let currentDeleteId = null;

function sanitizeStatus(status) {
  if (status === 'Processing') return 'Confirmed';
  if (status === 'Completed') return 'Installed';
  if (!['Pending','Confirmed','Installed','Cancelled'].includes(status)) return 'Pending';
  return status;
}

// ── Init ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  checkAuth();
  loadOrders();
  bindEvents();
});

// ── Auth ─────────────────────────────────────────────────
async function checkAuth() {
  try {
    const res = await fetch('/api/auth-check');
    const data = await res.json();
    if (!data.authenticated) {
      window.location.href = '/admin/login';
      return;
    }
    document.getElementById('userName').textContent = data.username;
    document.getElementById('userAvatar').textContent = data.username.charAt(0).toUpperCase();
  } catch (e) {
    window.location.href = '/admin/login';
  }
}

// ── Load Orders ──────────────────────────────────────────
async function loadOrders() {
  try {
    const res = await fetch('/api/orders');
    if (res.status === 401) { window.location.href = '/admin/login'; return; }
    allOrders = await res.json();
    allOrders.forEach(function(o) { o.status = sanitizeStatus(o.status); });
    updateStats();
    renderTable();
    document.getElementById('lastRefresh').textContent = 'Last updated: ' + new Date().toLocaleTimeString();
  } catch (e) {
    showToast('Failed to load orders.', 'error');
  }
}

// ── Stats ────────────────────────────────────────────────
function updateStats() {
  document.getElementById('statTotal').textContent = allOrders.length;
  document.getElementById('statPending').textContent = allOrders.filter(function(o) { return o.status === 'Pending'; }).length;
  document.getElementById('statConfirmed').textContent = allOrders.filter(function(o) { return o.status === 'Confirmed'; }).length;
  document.getElementById('statInstalled').textContent = allOrders.filter(function(o) { return o.status === 'Installed'; }).length;
  document.getElementById('statCancelled').textContent = allOrders.filter(function(o) { return o.status === 'Cancelled'; }).length;
}

// ── Render Table ─────────────────────────────────────────
function renderTable() {
  var tbody = document.getElementById('ordersTableBody');
  var search = document.getElementById('searchInput').value.toLowerCase();
  var statusFilter = document.getElementById('statusFilter').value;

  var filtered = allOrders;
  if (statusFilter !== 'all') {
    filtered = filtered.filter(function(o) { return o.status === statusFilter; });
  }
  if (search) {
    filtered = filtered.filter(function(o) {
      return (o.order_id || '').toLowerCase().includes(search) ||
        (o.customer_name || '').toLowerCase().includes(search) ||
        (o.phone || '').toLowerCase().includes(search) ||
        (o.isp || '').toLowerCase().includes(search) ||
        (o.plan_name || '').toLowerCase().includes(search) ||
        (o.address || '').toLowerCase().includes(search);
    });
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9"><div class="empty-state"><div class="empty-state-icon">📭</div><h3>No orders found</h3><p>Try adjusting your search or filter.</p></div></td></tr>';
    document.getElementById('tableCount').textContent = 'Showing 0 orders';
    return;
  }

  var rows = '';
  filtered.forEach(function(o) {
    var dt = o.submitted_at ? new Date(o.submitted_at) : null;
    var dateStr = dt ? dt.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '—';
    var timeStr = dt ? dt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '';

    var badgeMap = {
      'Pending': 'badge-pending',
      'Confirmed': 'badge-confirmed',
      'Installed': 'badge-installed',
      'Cancelled': 'badge-cancelled'
    };
    var badgeClass = badgeMap[o.status] || 'badge-pending';

    var planParts = [];
    if (o.speed) planParts.push(o.speed);
    if (o.tv_tier) planParts.push(o.tv_tier + ' TV');
    var planDetails = planParts.join(' · ');

    rows += '<tr>' +
      '<td><span class="order-id-cell" style="cursor:pointer;" onclick="showDetail(' + o.id + ')">' + escHtml(o.order_id) + '</span></td>' +
      '<td><div class="date-cell">' + dateStr + '<br>' + timeStr + '</div></td>' +
      '<td><strong>' + escHtml(o.isp || '—') + '</strong></td>' +
      '<td><div class="product-cell"><div class="product-cell-name">' + escHtml(o.plan_name || '—') + '</div><div class="product-cell-detail">' + escHtml(planDetails) + '</div></div></td>' +
      '<td><div class="customer-cell"><div class="customer-cell-name">' + escHtml(o.customer_name || '—') + '</div><div class="customer-cell-phone">' + escHtml(o.phone || '') + '</div></div></td>' +
      '<td class="date-cell">' + escHtml(o.install_date || '—') + '</td>' +
      '<td><span class="badge ' + badgeClass + '">' + o.status + '</span></td>' +
      '<td style="max-width:120px; font-size:0.82rem; color:var(--text-light); text-overflow:ellipsis; overflow:hidden; white-space:nowrap;" title="' + escAttr(o.notes || '') + '">' + escHtml(o.notes || '—') + '</td>' +
      '<td><div class="action-btns"><button class="btn-action btn-edit" onclick="openEdit(' + o.id + ')">✏️ Edit</button><button class="btn-action btn-delete" onclick="openDelete(' + o.id + ')">🗑</button></div></td>' +
      '</tr>';
  });

  tbody.innerHTML = rows;
  document.getElementById('tableCount').textContent = 'Showing ' + filtered.length + ' of ' + allOrders.length + ' orders';
}

// ── Detail Modal ─────────────────────────────────────────
function showDetail(id) {
  var o = allOrders.find(function(x) { return x.id === id; });
  if (!o) return;
  currentEditId = id;

  var paymentMethodDisplay = "Not Provided";
  if (o.payment_method === 'bank') paymentMethodDisplay = "Bank Account / Auto Debit";
  if (o.payment_method === 'card') paymentMethodDisplay = "Credit / Debit Card";

  var documentsHtml = '';

  if (o.payment_method === 'bank') {
    documentsHtml += '<span class="detail-label">Bankbook Photo</span>' +
      '<div class="detail-value" style="text-align:left;max-width:100%;width:100%;margin-top:4px;margin-bottom:12px;">';
    if (o.bankbook_filename) {
      var src = o.bankbook_filename.startsWith('data:') ? o.bankbook_filename : '/uploads/' + o.bankbook_filename;
      documentsHtml += '<div class="arc-preview"><img src="' + src + '" alt="Bankbook" onerror="this.parentElement.innerHTML=\'<p style=padding:10px;font-size:0.8rem;>Error Loading Image</p>\'"></div>' +
        '<a href="' + src + '" target="_blank" class="arc-link" download="bankbook.png">⬇️ View/Download Bankbook</a>';
    } else {
      documentsHtml += '—';
    }
    documentsHtml += '</div>';
  } else if (o.payment_method === 'card') {
    // Robust splitting for multi-images (supports both pipe | and comma ,)
    var files = (o.card_filename || '').split(/[|,]/).filter(Boolean);
    var front = files[0] || '';
    var back = files.length > 1 ? files[1] : '';

    documentsHtml += '<span class="detail-label">Card Front Photo</span>' +
      '<div class="detail-value" style="text-align:left;max-width:100%;width:100%;margin-top:4px;margin-bottom:12px;">';
    if (front) {
      var fSrc = front.startsWith('data:') ? front : '/uploads/' + front;
      documentsHtml += '<div class="arc-preview"><img src="' + fSrc + '" alt="Card Front" onerror="this.parentElement.innerHTML=\'<p style=padding:10px;font-size:0.8rem;>Error Loading</p>\'"></div>' +
        '<a href="' + fSrc + '" target="_blank" class="arc-link" download="card_front.png">⬇️ View Card Front</a>';
    } else {
      documentsHtml += '—';
    }
    documentsHtml += '</div>';

    documentsHtml += '<span class="detail-label">Card Back Photo</span>' +
      '<div class="detail-value" style="text-align:left;max-width:100%;width:100%;margin-top:4px;margin-bottom:12px;">';
    if (back) {
      var bSrc = back.startsWith('data:') ? back : '/uploads/' + back;
      documentsHtml += '<div class="arc-preview"><img src="' + bSrc + '" alt="Card Back" onerror="this.parentElement.innerHTML=\'<p style=padding:10px;font-size:0.8rem;>Error Loading</p>\'"></div>' +
        '<a href="' + bSrc + '" target="_blank" class="arc-link" download="card_back.png">⬇️ View Card Back</a>';
    } else {
      documentsHtml += '—';
    }
    documentsHtml += '</div>';
  }

  // ARC is always shown
  documentsHtml += '<span class="detail-label">ARC Photo (Front)</span>' +
    '<div class="detail-value" style="text-align:left;max-width:100%;width:100%;margin-top:4px;">';
  if (o.arc_filename) {
    var aSrc = o.arc_filename.startsWith('data:') ? o.arc_filename : '/uploads/' + o.arc_filename;
    documentsHtml += '<div class="arc-preview"><img src="' + aSrc + '" alt="ARC Preview" onerror="this.parentElement.innerHTML=\'<p style=padding:10px;font-size:0.8rem;>Error Loading</p>\'"></div>' +
      '<a href="' + aSrc + '" target="_blank" class="arc-link" download="arc.png">⬇️ View ARC Photo</a>';
  } else {
    documentsHtml += '—';
  }
  documentsHtml += '</div>';

  var selectedPending = o.status === 'Pending' ? 'selected' : '';
  var selectedConfirmed = o.status === 'Confirmed' ? 'selected' : '';
  var selectedInstalled = o.status === 'Installed' ? 'selected' : '';
  var selectedCancelled = o.status === 'Cancelled' ? 'selected' : '';

  var bodyEl = document.getElementById('detailModalBody');
  bodyEl.innerHTML =
    '<div class="detail-section">' +
      '<h3>📦 Plan Information</h3>' +
      '<div class="detail-row"><span class="detail-label">ISP</span><span class="detail-value">' + escHtml(o.isp || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Speed</span><span class="detail-value">' + escHtml(o.speed || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Plan Type</span><span class="detail-value">' + (o.tv_tier ? escHtml(o.tv_tier) + ' TV' : 'Internet Only') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">WiFi Included</span><span class="detail-value">' + (o.wifi_router === 'Included' ? 'Yes' : 'No') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Monthly Fee</span><span class="detail-value">' + escHtml(o.monthly_fee || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Installation Fee</span><span class="detail-value">₩36,300</span></div>' +
    '</div>' +
    '<div class="detail-section">' +
      '<h3>👤 Customer Information</h3>' +
      '<div class="detail-row"><span class="detail-label">Full Name</span><span class="detail-value">' + escHtml(o.customer_name || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">' + escHtml(o.phone || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Address</span><span class="detail-value">' + escHtml(o.address || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Install Date</span><span class="detail-value">' + escHtml(o.install_date || '—') + '</span></div>' +
      '<div class="detail-row"><span class="detail-label">Payment Method</span><span class="detail-value">' + paymentMethodDisplay + '</span></div>' +
    '</div>' +
    '<div class="detail-section">' +
      '<h3>📑 Uploaded Documents</h3>' +
      '<div class="detail-row" style="flex-direction:column;align-items:flex-start;">' +
        documentsHtml +
      '</div>' +
    '</div>' +
    '<div class="detail-section" style="background:#eeeded;padding:16px;border-radius:12px;margin-top:24px;">' +
      '<h3>📊 Order Status &amp; Notes</h3>' +
      '<div class="form-group" style="margin-top:10px;">' +
        '<label class="form-label">Current Status</label>' +
        '<select class="form-select" id="detailStatusEdit">' +
          '<option value="Pending" ' + selectedPending + '>⏳ Pending</option>' +
          '<option value="Confirmed" ' + selectedConfirmed + '>✅ Confirmed</option>' +
          '<option value="Installed" ' + selectedInstalled + '>🔧 Installed</option>' +
          '<option value="Cancelled" ' + selectedCancelled + '>❌ Cancelled</option>' +
        '</select>' +
      '</div>' +
      '<div class="form-group" style="margin-bottom:0;">' +
        '<label class="form-label">Admin Notes</label>' +
        '<textarea class="form-textarea" id="detailNotesEdit" placeholder="Type internal notes here...">' + escHtml(o.notes || '') + '</textarea>' +
      '</div>' +
    '</div>';
  openModal('detailModal');
}

async function saveDetailEdit() {
  if (!currentEditId) return;
  var data = {
    status: document.getElementById('detailStatusEdit').value,
    notes: document.getElementById('detailNotesEdit').value
  };

  try {
    var res = await fetch('/api/orders/' + currentEditId, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      showToast('Order updated successfully!', 'success');
      closeModal('detailModal');
      await loadOrders();
    } else {
      showToast('Failed to update order.', 'error');
    }
  } catch (e) {
    showToast('Network error.', 'error');
  }
}

// ── Edit Modal (Quick Edit) ──────────────────────────────
function openEdit(id) {
  var o = allOrders.find(function(x) { return x.id === id; });
  if (!o) return;
  currentEditId = id;

  var selP = o.status === 'Pending' ? 'selected' : '';
  var selC = o.status === 'Confirmed' ? 'selected' : '';
  var selI = o.status === 'Installed' ? 'selected' : '';
  var selX = o.status === 'Cancelled' ? 'selected' : '';

  var bodyEl = document.getElementById('editModalBody');
  bodyEl.innerHTML =
    '<div class="form-group">' +
      '<label class="form-label">Status</label>' +
      '<select class="form-select" id="editStatus">' +
        '<option value="Pending" ' + selP + '>⏳ Pending</option>' +
        '<option value="Confirmed" ' + selC + '>✅ Confirmed</option>' +
        '<option value="Installed" ' + selI + '>🔧 Installed</option>' +
        '<option value="Cancelled" ' + selX + '>❌ Cancelled</option>' +
      '</select>' +
    '</div>' +
    '<div class="form-row">' +
      '<div class="form-group"><label class="form-label">Customer Name</label><input type="text" class="form-input" id="editName" value="' + escAttr(o.customer_name || '') + '"></div>' +
      '<div class="form-group"><label class="form-label">Phone</label><input type="text" class="form-input" id="editPhone" value="' + escAttr(o.phone || '') + '"></div>' +
    '</div>' +
    '<div class="form-group"><label class="form-label">Address</label><textarea class="form-textarea" id="editAddress">' + escHtml(o.address || '') + '</textarea></div>' +
    '<div class="form-row">' +
      '<div class="form-group"><label class="form-label">ISP</label><input type="text" class="form-input" id="editIsp" value="' + escAttr(o.isp || '') + '"></div>' +
      '<div class="form-group"><label class="form-label">Plan Name</label><input type="text" class="form-input" id="editPlan" value="' + escAttr(o.plan_name || '') + '"></div>' +
    '</div>' +
    '<div class="form-group"><label class="form-label">Notes</label><textarea class="form-textarea" id="editNotes" placeholder="Add internal notes...">' + escHtml(o.notes || '') + '</textarea></div>';
  openModal('editModal');
}

async function saveEdit() {
  if (!currentEditId) return;
  var data = {
    status: document.getElementById('editStatus').value,
    customer_name: document.getElementById('editName').value,
    phone: document.getElementById('editPhone').value,
    address: document.getElementById('editAddress').value,
    isp: document.getElementById('editIsp').value,
    plan_name: document.getElementById('editPlan').value,
    notes: document.getElementById('editNotes').value
  };

  try {
    var res = await fetch('/api/orders/' + currentEditId, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      showToast('Order updated successfully!', 'success');
      closeModal('editModal');
      await loadOrders();
    } else {
      showToast('Failed to update order.', 'error');
    }
  } catch (e) {
    showToast('Network error.', 'error');
  }
}

// ── Delete ───────────────────────────────────────────────
function openDelete(id) {
  currentDeleteId = id;
  openModal('deleteModal');
}

async function confirmDelete() {
  if (!currentDeleteId) return;
  try {
    var res = await fetch('/api/orders/' + currentDeleteId, { method: 'DELETE' });
    if (res.ok) {
      showToast('Order deleted.', 'info');
      closeModal('deleteModal');
      await loadOrders();
    } else {
      showToast('Failed to delete order.', 'error');
    }
  } catch (e) {
    showToast('Network error.', 'error');
  }
}

// ── Clear All ────────────────────────────────────────────
async function confirmClearAll() {
  var input = document.getElementById('clearAllInput').value;
  if (input !== 'DELETE ALL') return;

  try {
    var res = await fetch('/api/orders', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmation: 'DELETE ALL' })
    });
    if (res.ok) {
      showToast('All data cleared.', 'info');
      closeModal('clearAllModal');
      document.getElementById('clearAllInput').value = '';
      await loadOrders();
    } else {
      showToast('Failed to clear data.', 'error');
    }
  } catch (e) {
    showToast('Network error.', 'error');
  }
}

// ── Modal Helpers ────────────────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
  document.body.style.overflow = '';
}

// Close modals with Escape or clicking backdrop
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.show').forEach(function(m) {
      closeModal(m.id);
    });
  }
});
document.querySelectorAll('.modal-overlay').forEach(function(overlay) {
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ── Bind Events ──────────────────────────────────────────
function bindEvents() {
  document.getElementById('searchInput').addEventListener('input', renderTable);
  document.getElementById('statusFilter').addEventListener('change', renderTable);
  document.getElementById('refreshBtn').addEventListener('click', loadOrders);
  document.getElementById('saveEditBtn').addEventListener('click', saveEdit);
  document.getElementById('saveDetailBtn').addEventListener('click', saveDetailEdit);

  document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
  document.getElementById('confirmClearAllBtn').addEventListener('click', confirmClearAll);

  document.getElementById('clearAllBtn').addEventListener('click', function() {
    document.getElementById('clearAllInput').value = '';
    document.getElementById('confirmClearAllBtn').disabled = true;
    openModal('clearAllModal');
  });

  document.getElementById('clearAllInput').addEventListener('input', function(e) {
    document.getElementById('confirmClearAllBtn').disabled = e.target.value !== 'DELETE ALL';
  });

  document.getElementById('logoutBtn').addEventListener('click', async function() {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  });
}

// ── Toast ────────────────────────────────────────────────
function showToast(msg, type) {
  type = type || 'info';
  var toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast ' + type + ' show';
  setTimeout(function() { toast.classList.remove('show'); }, 3500);
}

// ── HTML Escape ──────────────────────────────────────────
function escHtml(str) {
  var div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function escAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
