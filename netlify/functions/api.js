// ============================================================
// ConnectEase Korea — Netlify Serverless Backend (Postgres + Blobs)
// ============================================================
const express = require('express');
const serverless = require('serverless-http');
const { Pool } = require('pg');
const { getStore } = require('@netlify/blobs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const multer = require('multer');

// JWT Secret (for session management)
const JWT_SECRET = process.env.JWT_SECRET || 'connectease-korea-postgres-secret-2026';

// ── Database Initialization (Neon Postgres) ───────────────────
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// ── Storage Initialization (Netlify Blobs) ─────────────────────
const getBlobStore = () => getStore({ name: 'uploads', consistency: 'strong' });

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Multer for file parsing (Buffer storage)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 } });
const uploadFields = upload.fields([
  { name: 'arc_file', maxCount: 1 },
  { name: 'bankbook_file', maxCount: 1 },
  { name: 'card_file_front', maxCount: 1 },
  { name: 'card_file_back', maxCount: 1 }
]);

// ── Auth Middleware ──────────────────────────────────────────
function authenticateToken(req, res, next) {
  const token = req.cookies.admin_token;
  if (!token) {
    if (req.path.startsWith('/api/')) return res.status(401).json({ error: 'Unauthorized' });
    return res.redirect('/admin/login');
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
}

// ══════════════════════════════════════════════════════════════
//  AUTH API
// ══════════════════════════════════════════════════════════════
app.post('/api/login', async (req, res) => {
  // Manual body parsing for cases where middleware might skip it or receive Buffer
  let body = req.body;
  if (Buffer.isBuffer(body)) {
    body = body.toString('utf8');
  }
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { }
  }
  
  const { username, password } = body || {};
  
  try {
    const receivedKeys = body ? Object.keys(body).join(', ') : 'null';
    if (!username) {
      return res.status(400).json({ 
        error: `DEBUG: Username missing. Body type: ${typeof req.body}. Keys: [${receivedKeys}]` 
      });
    }

    const result = await pool.query('SELECT * FROM users WHERE LOWER(username) = LOWER($1)', [username.trim()]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'DEBUG: User account not found in DB.' });

    const user = result.rows[0];
    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'DEBUG: Password mismatch.' });
    }

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
    res.cookie('admin_token', token, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 3600000 });
    res.json({ success: true });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ 
      error: `DEBUG: Internal Server Error - ${e.message}`,
      detail: e.stack ? e.stack.split('\n')[0] : 'No stack'
    });
  }
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ success: true });
});

app.get('/api/auth-check', (req, res) => {
  const token = req.cookies.admin_token;
  if (!token) return res.json({ authenticated: false });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.json({ authenticated: false });
    res.json({ authenticated: true, username: decoded.username });
  });
});

// ══════════════════════════════════════════════════════════════
//  ORDER SUBMISSION API
// ══════════════════════════════════════════════════════════════
app.post('/api/orders', uploadFields, async (req, res) => {
  try {
    // Manual body parsing for cases where middleware might skip it or receive Buffer
    let d = req.body;
    if (Buffer.isBuffer(d)) {
      d = d.toString('utf8');
      try { d = JSON.parse(d); } catch (e) { }
    }
    if (typeof d === 'string') {
      try { d = JSON.parse(d); } catch (e) { }
    }

    const orderId = 'CE-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const now = new Date().toISOString();

    let arcFilename = "";
    let bankbookFilename = "";
    let cardFilename = "";

    const uploadToBlobs = async (field, file) => {
      if (!file) return "";
      const ext = file.originalname.split('.').pop();
      const filename = `${field}-${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
      const store = getBlobStore();
      await store.set(filename, file.buffer, { metadata: { contentType: file.mimetype } });
      return filename;
    };

    if (req.files) {
      if (req.files.arc_file) arcFilename = await uploadToBlobs('arc', req.files.arc_file[0]);
      if (req.files.bankbook_file) bankbookFilename = await uploadToBlobs('bankbook', req.files.bankbook_file[0]);
      const front = req.files.card_file_front ? await uploadToBlobs('card-front', req.files.card_file_front[0]) : "";
      const back = req.files.card_file_back ? await uploadToBlobs('card-back', req.files.card_file_back[0]) : "";
      if (front || back) cardFilename = [front, back].filter(Boolean).join(',');
    }

    const query = `
      INSERT INTO orders (
        order_id, submitted_at, status, isp, plan_name, speed, tv_tier, monthly_fee, 
        installation_fee, wifi_router, customer_name, nationality, arc_number, phone, 
        address, install_date, bank_info, arc_filename, payment_method, bank_name, 
        bank_account_number, card_last4, bankbook_filename, card_filename, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)
    `;
    const values = [
      orderId, now, 'Pending', d.isp || '', d.plan_name || '', d.speed || '', d.tv_tier || '', d.monthly_fee || '',
      d.installation_fee || '', d.wifi_router || 'Included', d.customer_name || '', d.nationality || '', d.arc_number || '', d.phone || '',
      d.address || '', d.install_date || '', d.bank_info || '', arcFilename, d.payment_method || '', d.bank_name || '',
      d.bank_account_number || '', d.card_last4 || '', bankbookFilename, cardFilename, d.notes || ''
    ];

    await pool.query(query, values);

    res.json({ success: true, orderId });
  } catch (err) {
    console.error('[Postgres API] Order submit error:', err);
    res.status(500).json({ error: `DEBUG: Order submit failed - ${err.message}`, detail: err.stack ? err.stack.split('\n')[0] : '' });
  }
});

// ══════════════════════════════════════════════════════════════
//  ADMIN API (protected)
// ══════════════════════════════════════════════════════════════

app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY submitted_at DESC');
    res.json(result.rows);
  } catch (e) { 
    console.error('Fetch orders error:', e);
    res.status(500).json({ error: 'DB Error' }); 
  }
});

app.get('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Order not found.' });
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: 'DB Error' }); }
});

app.patch('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const fields = Object.keys(req.body);
    if (fields.length === 0) return res.json({ success: true });

    const setClause = fields.map((f, i) => `${f} = $${i+1}`).join(', ');
    const values = fields.map(f => req.body[f]);
    values.push(req.params.id);

    await pool.query(`UPDATE orders SET ${setClause} WHERE id = $${values.length}`, values);
    res.json({ success: true });
  } catch (e) { 
    console.error('Update order error:', e);
    res.status(500).json({ error: 'Update Failed' }); 
  }
});

app.delete('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM orders WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: 'Delete Failed' }); }
});

app.delete('/api/orders', authenticateToken, async (req, res) => {
  if (req.body.confirmation !== 'DELETE ALL') return res.status(400).json({ error: 'Invalid confirmation' });
  try {
    await pool.query('DELETE FROM orders');
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: 'Clear All Failed' }); }
});

// Proxy for Netlify Blobs download
app.get('/uploads/:filename', async (req, res) => {
  try {
    const store = getBlobStore();
    const blob = await store.get(req.params.filename, { type: 'arrayBuffer' });
    if (!blob) return res.status(404).send('File not found.');

    const ext = req.params.filename.split('.').pop().toLowerCase();
    const mimeMap = { 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'png': 'image/png', 'gif': 'image/gif', 'pdf': 'application/pdf' };
    res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
    res.send(Buffer.from(blob));
  } catch (e) {
    console.error('Final catch error:', e);
    res.status(500).json({ error: `DEBUG: Global Error - ${e.message}` });
  }
// Global Error Handler for Express
app.use((err, req, res, next) => {
  console.error('Global Error:', err);
  res.status(err.status || 500).json({ 
    error: `DEBUG: Global Exception - ${err.message}`,
    stack: err.stack ? err.stack.split('\n')[0] : ''
  });
});

module.exports.handler = serverless(app);
