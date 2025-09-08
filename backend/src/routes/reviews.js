// backend/src/routes/reviews.js
const express = require('express');
const router = express.Router();

const { readDb, writeDb, generateId } = require('../utils/db');
const { requireAuth } = require('../middleware/auth');

function recomputeCourseRating(db, courseId) {
  const reviews = db.reviews.filter((r) => r.courseId === courseId);
  const count = reviews.length;
  const rating = count === 0 ? 0 : Number((reviews.reduce((a, r) => a + (r.rating || 0), 0) / count).toFixed(2));
  const course = db.courses.find((c) => c.id === courseId);
  if (course) {
    course.updatedAt = new Date().toISOString();
  }
  return { rating, numReviews: count };
}

router.get('/:courseId', async (req, res, next) => {
  try {
    const db = await readDb();
    const items = db.reviews.filter((r) => r.courseId === req.params.courseId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/:courseId', requireAuth, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { rating, comment = '' } = req.body || {};
    const r = Number(rating);
    if (!(r >= 1 && r <= 5)) return res.status(400).json({ error: 'Rating must be 1-5' });

    const db = await readDb();
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const enrolled = db.enrollments.find((e) => e.courseId === courseId && e.userId === req.user.id);
    if (!enrolled) return res.status(403).json({ error: 'Enroll before reviewing' });
    const existing = db.reviews.find((x) => x.courseId === courseId && x.userId === req.user.id);
    if (existing) return res.status(409).json({ error: 'Already reviewed' });

    const review = {
      id: generateId(),
      courseId,
      userId: req.user.id,
      rating: r,
      comment: String(comment).slice(0, 2000),
      createdAt: new Date().toISOString()
    };
    db.reviews.push(review);
    // recompute rating metadata (stored on read, but update timestamps)
    recomputeCourseRating(db, courseId);
    await writeDb(db);
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
});

module.exports = router;