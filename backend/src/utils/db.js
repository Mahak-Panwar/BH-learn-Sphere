const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

const DB_FILE_PATH = path.join(__dirname, '../../data/db.json');

let writeQueue = Promise.resolve();

async function ensureDatabaseInitialized() {
  const dirPath = path.dirname(DB_FILE_PATH);
  await fsp.mkdir(dirPath, { recursive: true });
  try {
    await fsp.access(DB_FILE_PATH, fs.constants.F_OK);
  } catch {
    const initial = {
      meta: { createdAt: new Date().toISOString(), version: 1 },
      users: [],
      sessions: [],
      courses: [],
      enrollments: [],
      reviews: []
    };
    await atomicWrite(DB_FILE_PATH, JSON.stringify(initial, null, 2));
  }
}

async function readDb() {
  const raw = await fsp.readFile(DB_FILE_PATH, 'utf8');
  const data = JSON.parse(raw || '{}');
  ensureDefaults(data);
  return data;
}

function ensureDefaults(db) {
  if (!db.meta) db.meta = { createdAt: new Date().toISOString(), version: 1 };
  db.users = Array.isArray(db.users) ? db.users : [];
  db.sessions = Array.isArray(db.sessions) ? db.sessions : [];
  db.courses = Array.isArray(db.courses) ? db.courses : [];
  db.enrollments = Array.isArray(db.enrollments) ? db.enrollments : [];
  db.reviews = Array.isArray(db.reviews) ? db.reviews : [];
}

async function writeDb(db) {
  ensureDefaults(db);
  const data = JSON.stringify(db, null, 2);
  await enqueueWrite(() => atomicWrite(DB_FILE_PATH, data));
}

function enqueueWrite(operation) {
  writeQueue = writeQueue.then(operation, operation);
  return writeQueue;
}

async function atomicWrite(filePath, data) {
  const tempPath = `${filePath}.tmp`;
  await fsp.writeFile(tempPath, data, 'utf8');
  await fsp.rename(tempPath, filePath);
}

function generateId() {
  return (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

module.exports = {
  ensureDatabaseInitialized,
  readDb,
  writeDb,
  generateId
};