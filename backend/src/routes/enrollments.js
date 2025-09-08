// backend/src/routes/enrollments.js
const express = require('express');
const router = express.Router();

const { readDb, writeDb, generateId } = require('../utils/db');
const { requireAuth } = require('../middleware/auth');

router.post('/:courseId', requireAuth, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const db = await readDb();
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const existing = db.enrollments.find((e) => e.courseId === courseId && e.userId === req.user.id);
    if (existing) return res.json(existing);

    const enrollment = {
      id: generateId(),
      courseId,
      userId: req.user.id,
      createdAt: new Date().toISOString(),
      progressPercent: 0
    };
    db.enrollments.push(enrollment);
    await writeDb(db);
    res.status(201).json(enrollment);
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const myEnrollments = db.enrollments.filter((e) => e.userId === req.user.id);
    res.json({ items: myEnrollments });
  } catch (err) {
    next(err);
  }
});

router.get('/me/courses', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const myEnrollments = db.enrollments.filter((e) => e.userId === req.user.id);
    const courseIds = new Set(myEnrollments.map((e) => e.courseId));
    const courses = db.courses.filter((c) => courseIds.has(c.id));
    res.json({ items: courses });
  } catch (err) {
    next(err);
  }
});

router.post('/:courseId/progress', requireAuth, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { percent } = req.body || {};
    const db = await readDb();
    const enrollment = db.enrollments.find((e) => e.courseId === courseId && e.userId === req.user.id);
    if (!enrollment) return res.status(404).json({ error: 'Not enrolled' });
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    enrollment.progressPercent = p;
    await writeDb(db);
    res.json(enrollment);
  } catch (err) {
    next(err);
  }
});

module.exports = router;