// backend/src/middleware/auth.js
const crypto = require('crypto');
const { readDb, writeDb } = require('../utils/db');

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashPassword(plain) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(plain, salt, 64);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(plain, stored) {
  try {
    const [scheme, saltHex, hashHex] = stored.split(':');
    if (scheme !== 'scrypt') return false;
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(plain, salt, expected.length);
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

async function createSession(userId, ttlMs = 7 * 24 * 60 * 60 * 1000) {
  const db = await readDb();
  const token = generateToken();
  const now = Date.now();
  const session = { token, userId, createdAt: now, expiresAt: now + ttlMs };
  db.sessions = db.sessions.filter((s) => s.expiresAt > now);
  db.sessions.push(session);
  await writeDb(db);
  return token;
}

async function destroySession(token) {
  const db = await readDb();
  const before = db.sessions.length;
  db.sessions = db.sessions.filter((s) => s.token !== token);
  if (db.sessions.length !== before) {
    await writeDb(db);
  }
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, credentials] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !credentials) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = credentials;
    const db = await readDb();
    const now = Date.now();
    const session = db.sessions.find((s) => s.token === token && s.expiresAt > now);
    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    const user = db.users.find((u) => u.id === session.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    req.user = { id: user.id, name: user.name, email: user.email, role: user.role || 'student' };
    req.token = token;
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

module.exports = {
  hashPassword,
  verifyPassword,
  createSession,
  destroySession,
  requireAuth,
  requireRole
};