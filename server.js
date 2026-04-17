// ============================================================
// ConnectEase Korea — Admin Server (Express + SQLite + bcrypt)
// ============================================================
const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const Database = require('better-sqlite3');
const multer = require('multer');
const fs = require('fs');

if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const prefix = file.fieldname === 'arc_file' ? 'arc' :
                   file.fieldname === 'bankbook_file' ? 'bankbook' :
                   file.fieldname.startsWith('card_file') ? 'card' : 'file';
    cb(null, prefix + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 10 * 1024 * 1024 } });
const uploadFields = upload.fields([
  { name: 'arc_file', maxCount: 1 },
  { name: 'bankbook_file', maxCount: 1 },
  { name: 'card_file_front', maxCount: 1 },
  { name: 'card_file_back', maxCount: 1 }
]);

const app = express();
const PORT = 8081;

// ── Database Setup ───────────────────────────────────────────
const db = new Database(path.join(__dirname, 'connectease.db'));
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT UNIQUE NOT NULL,
    submitted_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    isp TEXT,
    plan_name TEXT,
    speed TEXT,
    tv_tier TEXT,
    monthly_fee TEXT,
    installation_fee TEXT,
    wifi_router TEXT,
    customer_name TEXT NOT NULL,
    nationality TEXT,
    arc_number TEXT,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    install_date TEXT,
    bank_info TEXT,
    arc_filename TEXT,
    notes TEXT DEFAULT ''
  );
`);

// Add new columns for payment details (safe to re-run)
try { db.exec(`ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT ''`); } catch(e) {}
try { db.exec(`ALTER TABLE orders ADD COLUMN bank_name TEXT DEFAULT ''`); } catch(e) {}
try { db.exec(`ALTER TABLE orders ADD COLUMN bank_account_number TEXT DEFAULT ''`); } catch(e) {}
try { db.exec(`ALTER TABLE orders ADD COLUMN card_last4 TEXT DEFAULT ''`); } catch(e) {}
try { db.exec(`ALTER TABLE orders ADD COLUMN bankbook_filename TEXT DEFAULT ''`); } catch(e) {}
try { db.exec(`ALTER TABLE orders ADD COLUMN card_filename TEXT DEFAULT ''`); } catch(e) {}

// ── Seed Admin User (pre-computed bcrypt hash — password never stored in plaintext) ──
const ADMIN_USERNAME = 'umjc25';
const ADMIN_PASSWORD_HASH = '$2b$12$u4in2kKArl3I7z8D0oSpFOfWugpm.JYwau1cllYmE7ctNEXMq5hpi';

const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(ADMIN_USERNAME);
if (!existingUser) {
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(ADMIN_USERNAME, ADMIN_PASSWORD_HASH);
  console.log(`[DB] Admin user "${ADMIN_USERNAME}" created with bcrypt-hashed password.`);
}

// ── Middleware ────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'connectease-korea-admin-secret-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 3600000 } // 1 hour
}));

// ── Auth Middleware ──────────────────────────────────────────
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) return next();
  if (req.path.startsWith('/api/')) return res.status(401).json({ error: 'Unauthorized' });
  return res.redirect('/admin/login');
}

// ── Static Files (serve the frontend) ──────────────
app.use('/admin', express.static(path.join(__dirname, 'admin'), { extensions: ['html'] }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(__dirname, { extensions: ['html'] }));

// ══════════════════════════════════════════════════════════════
//  AUTH API
// ══════════════════════════════════════════════════════════════
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  req.session.userId = user.id;
  req.session.username = user.username;
  res.json({ success: true });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/auth-check', (req, res) => {
  if (req.session && req.session.userId) {
    return res.json({ authenticated: true, username: req.session.username });
  }
  res.json({ authenticated: false });
});

// ══════════════════════════════════════════════════════════════
//  ORDER SUBMISSION API
// ══════════════════════════════════════════════════════════════
app.post('/api/orders', uploadFields, (req, res) => {
  try {
    const d = req.body;
    const arcFilename = req.files?.arc_file?.[0]?.filename || (d.arc_filename || '');
    const bankbookFilename = req.files?.bankbook_file?.[0]?.filename || '';
    const cardFilenameFront = req.files?.card_file_front?.[0]?.filename || '';
    const cardFilenameBack = req.files?.card_file_back?.[0]?.filename || '';
    const cardFilename = (cardFilenameFront && cardFilenameBack) ? `${cardFilenameFront},${cardFilenameBack}` : (cardFilenameFront || cardFilenameBack || '');
    const orderId = 'CE-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO orders (
        order_id, submitted_at, isp, plan_name, speed, tv_tier,
        monthly_fee, installation_fee, wifi_router,
        customer_name, nationality, arc_number, phone, address, install_date,
        bank_info, arc_filename, payment_method, bank_name, bank_account_number,
        card_last4, bankbook_filename, card_filename, notes, status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
    `).run(
      orderId, now,
      d.isp || '', d.plan_name || '', d.speed || '', d.tv_tier || '',
      d.monthly_fee || '', d.installation_fee || '', d.wifi_router || 'Included',
      d.customer_name || '', d.nationality || '', d.arc_number || '', d.phone || '', d.address || '', d.install_date || '',
      d.bank_info || '', arcFilename, d.payment_method || '', d.bank_name || '', d.bank_account_number || '',
      d.card_last4 || '', bankbookFilename, cardFilename, d.notes || ''
    );

    res.json({ success: true, orderId });
  } catch (err) {
    console.error('[API] Order submit error:', err);
    res.status(500).json({ error: 'Failed to save order.' });
  }
});

// ══════════════════════════════════════════════════════════════
//  ADMIN API (protected)
// ══════════════════════════════════════════════════════════════

// Get all orders
app.get('/api/orders', requireAuth, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json(orders);
});

// Get single order
app.get('/api/orders/:id', requireAuth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
});

// Update order
app.patch('/api/orders/:id', requireAuth, (req, res) => {
  const { status, notes, customer_name, nationality, arc_number, phone, address, install_date, bank_info,
          isp, plan_name, speed, tv_tier, monthly_fee, installation_fee, wifi_router } = req.body;
  
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  db.prepare(`
    UPDATE orders SET
      status = COALESCE(?, status),
      notes = COALESCE(?, notes),
      customer_name = COALESCE(?, customer_name),
      nationality = COALESCE(?, nationality),
      arc_number = COALESCE(?, arc_number),
      phone = COALESCE(?, phone),
      address = COALESCE(?, address),
      install_date = COALESCE(?, install_date),
      bank_info = COALESCE(?, bank_info),
      isp = COALESCE(?, isp),
      plan_name = COALESCE(?, plan_name),
      speed = COALESCE(?, speed),
      tv_tier = COALESCE(?, tv_tier),
      monthly_fee = COALESCE(?, monthly_fee),
      installation_fee = COALESCE(?, installation_fee),
      wifi_router = COALESCE(?, wifi_router)
    WHERE id = ?
  `).run(
    status || null, notes !== undefined ? notes : null,
    customer_name || null, nationality || null, arc_number || null, phone || null, address || null,
    install_date || null, bank_info || null,
    isp || null, plan_name || null, speed || null, tv_tier || null,
    monthly_fee || null, installation_fee || null, wifi_router || null,
    req.params.id
  );

  res.json({ success: true });
});

// Delete single order
app.delete('/api/orders/:id', requireAuth, (req, res) => {
  const result = db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Order not found.' });
  res.json({ success: true });
});

// Delete all orders
app.delete('/api/orders', requireAuth, (req, res) => {
  const { confirmation } = req.body;
  if (confirmation !== 'DELETE ALL') {
    return res.status(400).json({ error: 'Please type "DELETE ALL" to confirm.' });
  }
  db.prepare('DELETE FROM orders').run();
  res.json({ success: true });
});

// ── Admin HTML routes ────────────────────────────────────────
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'login.html'));
});

app.get('/admin', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

// ── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 ConnectEase Korea Server running at http://localhost:${PORT}`);
  console.log(`📊 Admin Dashboard: http://localhost:${PORT}/admin`);
  console.log(`🔐 Admin Login: http://localhost:${PORT}/admin/login\n`);
});
