// backend/src/routes/auth.js
const express = require('express');
const router = express.Router();

const { readDb, writeDb, generateId } = require('../utils/db');
const { hashPassword, verifyPassword, createSession, destroySession, requireAuth } = require('../middleware/auth');

const ALLOWED_ROLES = ['student', 'instructor', 'admin'];

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'student' } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    if (!ALLOWED_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' });

    const db = await readDb();
    const exists = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    const user = {
      id: generateId(),
      name,
      email,
      role,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    await writeDb(db);

    const token = await createSession(user.id);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = await createSession(user.id);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

router.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await destroySession(req.token);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;