require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};
const DB_NAME = process.env.DB_NAME || 'teleassist_db';
let pool;

async function initDatabase() {
  const conn = await mysql.createConnection(dbConfig);
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await conn.end();

  pool = mysql.createPool({ ...dbConfig, database: DB_NAME, waitForConnections: true, connectionLimit: 10 });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      uid INT AUTO_INCREMENT PRIMARY KEY,
      fullName VARCHAR(150) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(50) DEFAULT '',
      role VARCHAR(50) DEFAULT 'customer',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ticketNumber VARCHAR(50) UNIQUE NOT NULL,
      customerId VARCHAR(50) NOT NULL,
      customerName VARCHAR(150) NOT NULL,
      customerEmail VARCHAR(150) NOT NULL,
      phone VARCHAR(50) DEFAULT '',
      issueType VARCHAR(100) NOT NULL,
      location VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      status VARCHAR(50) DEFAULT 'Submitted',
      assignedTechnician VARCHAR(150) DEFAULT '',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ticket_history (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ticketId INT NOT NULL,
      status VARCHAR(50) NOT NULL,
      note TEXT NOT NULL,
      updatedBy VARCHAR(150) NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE
    )
  `);

  const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM users');
  if (cnt === 0) {
    await pool.query(
      'INSERT INTO users (fullName, email, password, phone, role) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)',
      [
        'TeleAssist Admin', 'admin@teleassist.ph', 'password123', '0917-100-0001', 'admin',
        'Juan Dela Cruz', 'customer@teleassist.ph', 'password123', '0917-200-0002', 'customer'
      ]
    );

    const [t1] = await pool.query(
      `INSERT INTO tickets (ticketNumber, customerId, customerName, customerEmail, phone, issueType, location, description, status, assignedTechnician)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['TA-2026-1001', '2', 'Juan Dela Cruz', 'customer@teleassist.ph', '0917-200-0002', 'Internet Interruption', 'Tacloban City, Brgy. 54', 'Intermittent fiber connection since morning.', 'In Progress', 'Engr. Marco Reyes']
    );
    await pool.query(
      'INSERT INTO ticket_history (ticketId, status, note, updatedBy) VALUES (?, ?, ?, ?), (?, ?, ?, ?)',
      [
        t1.insertId, 'Submitted', 'Your service issue has been submitted successfully.', 'Juan Dela Cruz',
        t1.insertId, 'In Progress', 'Field technician dispatched to inspect optical line.', 'TeleAssist Admin'
      ]
    );
  }
}

const formatUser = (u) => ({ uid: String(u.uid), fullName: u.fullName, email: u.email, phone: u.phone, role: u.role });
const formatTicket = (t) => ({ ...t, id: String(t.id), customerId: String(t.customerId) });

app.get('/api/v1', (req, res) => res.json({ status: 'TeleAssist Live API + MySQL running', database: DB_NAME }));

app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { fullName, email, password, phone = '', role = 'customer' } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ message: 'Full name, email, and password are required.' });
    const [exists] = await pool.query('SELECT uid FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ message: 'Email is already registered.' });
    const [result] = await pool.query(
      'INSERT INTO users (fullName, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, password, phone, role]
    );
    const [rows] = await pool.query('SELECT * FROM users WHERE uid = ?', [result.insertId]);
    const user = formatUser(rows[0]);
    res.status(201).json({ accessToken: `ta-jwt.${Buffer.from(user.email).toString('base64')}`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid email or password.' });
    const user = formatUser(rows[0]);
    res.json({ accessToken: `ta-jwt.${Buffer.from(user.email).toString('base64')}`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/v1/tickets', async (req, res) => {
  try {
    const { customerId, status } = req.query;
    let sql = 'SELECT * FROM tickets WHERE 1=1';
    const params = [];
    if (customerId) { sql += ' AND customerId = ?'; params.push(String(customerId)); }
    if (status && status !== 'All') { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows.map(formatTicket));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/v1/tickets/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tickets WHERE id = ?', [Number(req.params.id)]);
    if (!rows.length) return res.status(404).json({ message: 'Ticket not found.' });
    res.json(formatTicket(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/v1/tickets', async (req, res) => {
  try {
    const { customerId, customerName, customerEmail, phone = '', issueType, location, description } = req.body;
    if (!customerName || !issueType || !location || !description) {
      return res.status(400).json({ message: 'Missing required ticket fields.' });
    }
    const ticketNumber = `TA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const [result] = await pool.query(
      `INSERT INTO tickets (ticketNumber, customerId, customerName, customerEmail, phone, issueType, location, description, status, assignedTechnician)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Submitted', '')`,
      [ticketNumber, String(customerId || '0'), customerName, customerEmail || '', phone, issueType, location.trim(), description.trim()]
    );
    await pool.query(
      'INSERT INTO ticket_history (ticketId, status, note, updatedBy) VALUES (?, ?, ?, ?)',
      [result.insertId, 'Submitted', 'Your service issue has been submitted successfully.', customerName]
    );
    const [rows] = await pool.query('SELECT * FROM tickets WHERE id = ?', [result.insertId]);
    res.status(201).json(formatTicket(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/v1/tickets/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, note, updatedBy = 'Staff', assignedTechnician } = req.body;
    const [rows] = await pool.query('SELECT * FROM tickets WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'Ticket not found.' });
    const current = rows[0];
    const nextStatus = status || current.status;
    const nextTech = assignedTechnician !== undefined ? assignedTechnician : current.assignedTechnician;

    await pool.query('UPDATE tickets SET status = ?, assignedTechnician = ? WHERE id = ?', [nextStatus, nextTech, id]);
    await pool.query(
      'INSERT INTO ticket_history (ticketId, status, note, updatedBy) VALUES (?, ?, ?, ?)',
      [id, nextStatus, (note && note.trim()) || `Ticket status changed to ${nextStatus}.`, updatedBy]
    );
    const [updated] = await pool.query('SELECT * FROM tickets WHERE id = ?', [id]);
    res.json(formatTicket(updated[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/v1/tickets/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM tickets WHERE id = ?', [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Ticket not found.' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/v1/tickets/:id/history', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM ticket_history WHERE ticketId = ? ORDER BY id DESC', [Number(req.params.id)]);
    res.json(rows.map((h) => ({ ...h, id: String(h.id) })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const PORT = Number(process.env.PORT || 4000);
initDatabase()
  .then(() => app.listen(PORT, () => console.log(`TeleAssist Live API + MySQL (${DB_NAME}) running on http://localhost:${PORT}/api/v1`)))
  .catch((err) => { console.error('MySQL connection failed:', err.message); process.exit(1); });
