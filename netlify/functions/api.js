// ============================================================
// ConnectEase Korea — Netlify Serverless Backend (V4 STABLE)
// ============================================================
const express = require('express');
const serverless = require('serverless-http');
const { Pool } = require('pg');
const { getStore } = require('@netlify/blobs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const multer = require('multer');

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'connectease-korea-postgres-secret-2026';

// Database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const getBlobStore = () => getStore({ name: 'uploads', consistency: 'strong' });

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Multer with explicit error handling
const upload = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit per file
});
const uploadFields = upload.fields([
  { name: 'arc_file', maxCount: 1 },
  { name: 'bankbook_file', maxCount: 1 },
  { name: 'card_file_front', maxCount: 1 },
  { name: 'card_file_back', maxCount: 1 }
]);

// Auth Middleware
function authenticateToken(req, res, next) {
  const token = req.cookies.admin_token;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
}

// ── Login ──
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

    const result = await pool.query('SELECT * FROM users WHERE LOWER(username) = LOWER($1)', [username.trim()]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'User not found' });

    const user = result.rows[0];
    if (!bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ error: 'Invalid password' });

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '2h' });
    res.cookie('admin_token', token, { httpOnly: true, secure: true, sameSite: 'strict', maxAge: 7200000 });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: `Login crash: ${e.message}` });
  }
});

// ── Submit Order ──
app.post('/api/orders', (req, res, next) => {
  uploadFields(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(500).json({ error: `Server error during upload: ${err.message}` });
    }
    next();
  });
}, async (req, res) => {
  try {
    const d = req.body;
    const orderId = 'CE-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const now = new Date().toISOString();

    let arcName = "", bankbookName = "", cardName = "";

    const uploadFile = async (field, file) => {
      if (!file) return "";
      const ext = file.originalname.split('.').pop();
      const filename = `${field}-${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
      const store = getBlobStore();
      await store.set(filename, file.buffer, { metadata: { contentType: file.mimetype } });
      return filename;
    };

    if (req.files) {
      if (req.files.arc_file) arcName = await uploadFile('arc', req.files.arc_file[0]);
      if (req.files.bankbook_file) bankbookName = await uploadFile('bankbook', req.files.bankbook_file[0]);
      const cf = req.files.card_file_front ? await uploadFile('card-f', req.files.card_file_front[0]) : "";
      const cb = req.files.card_file_back ? await uploadFile('card-b', req.files.card_file_back[0]) : "";
      if (cf || cb) cardName = [cf, cb].filter(Boolean).join(',');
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
      d.address || '', d.install_date || '', d.bank_info || '', arcName, d.payment_method || '', d.bank_name || '',
      d.bank_account_number || '', d.card_last4 || '', bankbookName, cardName, d.notes || ''
    ];

    await pool.query(query, values);
    res.json({ success: true, orderId });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: `Database/Submit error: ${err.message}` });
  }
});

// ── Admin Orders ──
app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY submitted_at DESC');
    res.json(result.rows);
  } catch (e) { res.status(500).json({ error: 'DB Fetch error' }); }
});

app.get('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: 'DB Fetch single error' }); }
});

app.patch('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const fields = Object.keys(req.body);
    if (!fields.length) return res.json({ success: true });
    const setClause = fields.map((f, i) => `${f} = $${i+1}`).join(', ');
    const values = fields.map(f => req.body[f]);
    values.push(req.params.id);
    await pool.query(`UPDATE orders SET ${setClause} WHERE id = $${values.length}`, values);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: 'Update error' }); }
});

// ── Blob Proxy ──
app.get('/uploads/:filename', async (req, res) => {
  try {
    const store = getBlobStore();
    const blob = await store.get(req.params.filename, { type: 'arrayBuffer' });
    if (!blob) return res.status(404).send('Not found');
    res.send(Buffer.from(blob));
  } catch (e) { res.status(500).send('Proxy error'); }
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  console.error('Global Error Handler:', err);
  res.status(500).json({ error: `Global Catch: ${err.message}` });
});

module.exports.handler = serverless(app);
