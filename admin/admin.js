// Admin Logic
document.addEventListener('DOMContentLoaded', () => {
  const isLoginPage = window.location.pathname.includes('/login');

  if (isLoginPage) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = document.getElementById('username').value;
      const pass = document.getElementById('password').value;
      const errDiv = document.getElementById('loginError');
      
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password: pass })
      });
      const data = await res.json();
      
      if (data.success) {
        window.location.href = '/admin';
      } else {
        errDiv.textContent = data.error || 'Login failed';
        errDiv.style.display = 'block';
      }
    });
    return;
  }

  // Dashboard Page Logic
  checkAuth();

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  });

  document.getElementById('refreshBtn').addEventListener('click', fetchOrders);
  
  document.getElementById('deleteAllBtn').addEventListener('click', async () => {
    const confirmation = prompt('Type "DELETE ALL" to wipe the database. This action CANNOT be undone.');
    if (confirmation === 'DELETE ALL') {
      await fetch('/api/orders', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation })
      });
      fetchOrders();
    }
  });

  const modal = document.getElementById('editModal');
  document.getElementById('closeModal').addEventListener('click', () => modal.classList.remove('active'));
  
  document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const body = {
      status: document.getElementById('editStatus').value,
      notes: document.getElementById('editNotes').value,
      customer_name: document.getElementById('editName').value,
      isp: document.getElementById('editIsp').value,
      plan_name: document.getElementById('editPlan').value,
      speed: document.getElementById('editSpeed').value,
      tv_tier: document.getElementById('editTvTier').value,
      monthly_fee: document.getElementById('editMonthly').value,
      wifi_router: document.getElementById('editWifi').value
    };

    const res = await fetch(\`/api/orders/\${id}\`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (data.success) {
      modal.classList.remove('active');
      fetchOrders();
    } else {
      alert('Error saving changes');
    }
  });

  async function checkAuth() {
    const res = await fetch('/api/auth-check');
    const data = await res.json();
    if (!data.authenticated) {
      window.location.href = '/admin/login';
    } else {
      fetchOrders();
    }
  }

  async function fetchOrders() {
    const res = await fetch('/api/orders');
    if (res.status === 401) {
      window.location.href = '/admin/login';
      return;
    }
    const orders = await res.json();
    const tbody = document.querySelector('#ordersTable tbody');
    tbody.innerHTML = '';

    orders.forEach(o => {
      const tr = document.createElement('tr');
      const d = new Date(o.submitted_at).toLocaleDateString();
      const statusClass = 'status-' + o.status.toLowerCase();
      
      tr.innerHTML = \`
        <td><strong>\${o.order_id}</strong></td>
        <td>\${d}</td>
        <td>\${o.customer_name}<br><small style="color:#666;">\${o.phone}</small></td>
        <td><strong>\${o.isp}</strong></td>
        <td>\${o.plan_name}<br><small style="color:#666;">\${o.speed} \${o.tv_tier?' | '+o.tv_tier+' TV':''}</small></td>
        <td>₩\${o.monthly_fee} <small>(WiFi: \${o.wifi_router})</small></td>
        <td><span class="status-badge \${statusClass}">\${o.status}</span></td>
        <td>
          <button class="action-btn" onclick="editOrder(\${o.id})">Edit</button>
          <button class="action-btn" onclick="deleteOrder(\${o.id})" style="color:red;">Del</button>
        </td>
      \`;
      tbody.appendChild(tr);
    });
  }

  window.editOrder = async function(id) {
    const res = await fetch(\`/api/orders/\${id}\`);
    if (!res.ok) return alert('Order not found');
    const o = await res.json();

    document.getElementById('editId').value = o.id;
    document.getElementById('editStatus').value = o.status;
    document.getElementById('editName').value = o.customer_name;
    document.getElementById('editIsp').value = o.isp;
    document.getElementById('editPlan').value = o.plan_name;
    document.getElementById('editSpeed').value = o.speed;
    document.getElementById('editTvTier').value = o.tv_tier;
    document.getElementById('editMonthly').value = o.monthly_fee;
    document.getElementById('editWifi').value = o.wifi_router;
    document.getElementById('editNotes').value = o.notes;

    document.getElementById('infoContact').textContent = o.phone;
    document.getElementById('infoAddress').textContent = o.address + ' (Install Date: ' + o.install_date + ')';
    document.getElementById('infoBank').textContent = o.bank_info;
    document.getElementById('infoArc').textContent = o.arc_number;
    document.getElementById('infoNat').textContent = o.nationality;
    
    if (o.arc_filename) {
      document.getElementById('infoArcLink').href = \`/uploads/\${o.arc_filename}\`;
      document.getElementById('infoArcLink').style.display = 'inline';
    } else {
      document.getElementById('infoArcLink').style.display = 'none';
    }

    modal.classList.add('active');
  };

  window.deleteOrder = async function(id) {
    if (confirm('Are you sure you want to delete this order?')) {
      await fetch(\`/api/orders/\${id}\`, { method: 'DELETE' });
      fetchOrders();
    }
  };
});
