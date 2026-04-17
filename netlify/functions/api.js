// ============================================================
// ConnectEase Korea — Netlify Serverless Backend (V5 STABLE)
// ============================================================
const express = require('express');
const serverless = require('serverless-http');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const multer = require('multer');

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'connectease-korea-postgres-secret-2026';

// Database (Postgres)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const app = express();
// Increase JSON/URL limit for Base64 image data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Multer (Memory Storage)
const upload = multer({ 
  storage: multer.memoryStorage(), 
  limits: { fileSize: 4 * 1024 * 1024 } // 4MB per file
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
    let b = req.body;
    let debugInfo = `Type: ${typeof b}, IsBuffer: ${Buffer.isBuffer(b)}`;
    
    if (Buffer.isBuffer(b)) {
       const str = b.toString('utf8');
       debugInfo += `, StrLen: ${str.length}`;
       try { b = JSON.parse(str); } catch(e) { debugInfo += `, ParseErr: ${e.message}`; }
    }
    if (typeof b === 'string') {
       debugInfo += `, String: ${b.substring(0, 20)}...`;
       try { b = JSON.parse(b); } catch(e) { debugInfo += `, ParseErr: ${e.message}`; }
    }
    
    const { username, password } = b || {};
    if (!username || !password) {
      return res.status(400).json({ error: `DEBUG_LOGIN: ${debugInfo}, Keys: ${b ? Object.keys(b).join(',') : 'null'}` });
    }
    const result = await pool.query('SELECT * FROM users WHERE LOWER(username) = LOWER($1)', [username.trim()]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'User not found' });
    const user = result.rows[0];
    if (!bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ error: 'Invalid password' });
    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.cookie('admin_token', token, { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax', // Relaxed for better redirect support
      path: '/',      // Explicit root path
      maxAge: 86400000 
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: `Login error: ${e.message}` });
  }
});

// ── Logout ──
app.post('/api/logout', (req, res) => {
  res.clearCookie('admin_token', { path: '/' });
  res.json({ success: true });
});

app.get('/api/auth-check', (req, res) => {
  const token = req.cookies ? req.cookies.admin_token : null;
  if (!token) return res.json({ authenticated: false, debug: 'No cookie' });
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.json({ authenticated: false, debug: err.message });
    res.json({ authenticated: true, username: decoded.username });
  });
});

// ── Submit Order (Direct to DB Storage) ──
app.post('/api/orders', uploadFields, async (req, res) => {
  try {
    const d = req.body;
    const orderId = 'CE-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const now = new Date().toISOString();

    const getBase64 = (file) => {
      if (!file) return "";
      return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    };

    let arcB64 = "";
    let bankbookB64 = "";
    let cardB64 = "";

    if (req.files) {
      if (req.files.arc_file) arcB64 = getBase64(req.files.arc_file[0]);
      if (req.files.bankbook_file) bankbookB64 = getBase64(req.files.bankbook_file[0]);
      const cf = req.files.card_file_front ? getBase64(req.files.card_file_front[0]) : "";
      const cb = req.files.card_file_back ? getBase64(req.files.card_file_back[0]) : "";
      if (cf || cb) cardB64 = [cf, cb].filter(Boolean).join('|'); // Separator
    }

    const query = `
      INSERT INTO orders (
        order_id, submitted_at, status, isp, plan_name, customer_name, phone, 
        address, install_date, payment_method, arc_filename, 
        bankbook_filename, card_filename
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    `;
    const values = [
      orderId, now, 'Pending', d.isp || '', d.plan_name || '', d.customer_name || '', d.phone || '',
      d.address || '', d.install_date || '', d.payment_method || '', arcB64, bankbookB64, cardB64
    ];

    await pool.query(query, values);
    res.json({ success: true, orderId });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: `Database Save Error (Bypassed Blobs): ${err.message}` });
  }
});

// ── Admin Orders ──
app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    // Only return names and metadata for list view to keep payload small
    const result = await pool.query('SELECT id, order_id, submitted_at, status, isp, plan_name, customer_name, phone FROM orders ORDER BY submitted_at DESC');
    res.json(result.rows);
  } catch (e) { res.status(500).json({ error: 'Fetch failed' }); }
});

app.get('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: 'Fetch single failed' }); }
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
  } catch (e) { res.status(500).json({ error: 'Update failed' }); }
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Global Error:', err);
  res.status(500).json({ error: `System Exception: ${err.message}` });
});

module.exports.handler = serverless(app);
