// backend/src/routes/courses.js
const express = require('express');
const router = express.Router();

const { readDb, writeDb, generateId } = require('../utils/db');
const { requireAuth, requireRole } = require('../middleware/auth');

function computeCourseRating(db, courseId) {
  const reviews = db.reviews.filter((r) => r.courseId === courseId);
  if (reviews.length === 0) return { rating: 0, numReviews: 0 };
  const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
  return { rating: Number((sum / reviews.length).toFixed(2)), numReviews: reviews.length };
}

router.get('/', async (req, res, next) => {
  try {
    const { q = '', category, sort = 'popular', page = '1', pageSize = '12' } = req.query;
    const db = await readDb();
    let items = db.courses.slice();

    if (q) {
      const needle = String(q).toLowerCase();
      items = items.filter((c) =>
        (c.title || '').toLowerCase().includes(needle) ||
        (c.description || '').toLowerCase().includes(needle)
      );
    }
    if (category) {
      items = items.filter((c) => (c.categories || []).includes(String(category)));
    }
    // decorate with rating
    items = items.map((c) => {
      const { rating, numReviews } = computeCourseRating(db, c.id);
      return { ...c, rating, numReviews };
    });

    if (sort === 'rating') items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sort === 'newest') items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else items.sort((a, b) => (b.numReviews || 0) - (a.numReviews || 0));

    const p = Math.max(1, parseInt(page, 10) || 1);
    const ps = Math.min(50, Math.max(1, parseInt(pageSize, 10) || 12));
    const start = (p - 1) * ps;
    const paged = items.slice(start, start + ps);

    res.json({ items: paged, total: items.length, page: p, pageSize: ps });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const db = await readDb();
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const { rating, numReviews } = computeCourseRating(db, course.id);
    res.json({ ...course, rating, numReviews });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireRole('instructor', 'admin'), async (req, res, next) => {
  try {
    const { title, description, price = 0, categories = [], sections = [] } = req.body || {};
    if (!title || !description) return res.status(400).json({ error: 'Missing fields' });

    const db = await readDb();
    const nowIso = new Date().toISOString();
    const course = {
      id: generateId(),
      title,
      description,
      price: Number(price) || 0,
      categories: Array.isArray(categories) ? categories : [],
      sections: Array.isArray(sections) ? sections : [],
      instructorId: req.user.id,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    db.courses.push(course);
    await writeDb(db);
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, requireRole('instructor', 'admin'), async (req, res, next) => {
  try {
    const db = await readDb();
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    if (req.user.role !== 'admin' && course.instructorId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const { title, description, price, categories, sections } = req.body || {};
    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (price !== undefined) course.price = Number(price) || 0;
    if (categories !== undefined) course.categories = Array.isArray(categories) ? categories : [];
    if (sections !== undefined) course.sections = Array.isArray(sections) ? sections : [];
    course.updatedAt = new Date().toISOString();
    await writeDb(db);
    res.json(course);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, requireRole('instructor', 'admin'), async (req, res, next) => {
  try {
    const db = await readDb();
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    if (req.user.role !== 'admin' && course.instructorId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    db.courses = db.courses.filter((c) => c.id !== course.id);
    db.enrollments = db.enrollments.filter((e) => e.courseId !== course.id);
    db.reviews = db.reviews.filter((r) => r.courseId !== course.id);
    await writeDb(db);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;