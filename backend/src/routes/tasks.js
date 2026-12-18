const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const PRIORITIES = ['low', 'medium', 'high'];

/**
 * PRIVACY: every query below includes { user: req.user._id }.
 * A task that belongs to someone else is indistinguishable from a task that
 * doesn't exist: both return 404. The owner is never read from the request body.
 */
const owned = (req) => ({ _id: req.params.id, user: req.user._id });

// Rejects malformed ids with 404 before they reach MongoDB.
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Task not found.' });
  next();
});

// Whitelists fields and validates them. Returns { data } or { error }.
function parseTask(body, { partial = false } = {}) {
  const data = {};

  if (!partial || body.title !== undefined) {
    const title = String(body.title || '').trim();
    if (!title) return { error: 'Title is required.' };
    if (title.length > 120) return { error: 'Title must be 120 characters or fewer.' };
    data.title = title;
  }
  if (body.description !== undefined) {
    const description = String(body.description).trim();
    if (description.length > 1000) return { error: 'Description must be 1000 characters or fewer.' };
    data.description = description;
  }
  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) return { error: 'Priority must be low, medium or high.' };
    data.priority = body.priority;
  }
  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') {
      data.dueDate = null;
    } else {
      const d = new Date(body.dueDate);
      if (Number.isNaN(d.getTime())) return { error: 'Due date is not valid.' };
      data.dueDate = d;
    }
  }
  return { data };
}

// GET /api/tasks?status=all|pending|completed|overdue|upcoming&priority=&q=&sort=
router.get('/', async (req, res, next) => {
  try {
    const { status = 'all', priority, q, sort = 'due' } = req.query;
    const now = new Date();
    const filter = { user: req.user._id };

    if (status === 'pending') filter.completed = false;
    else if (status === 'completed') filter.completed = true;
    else if (status === 'overdue') Object.assign(filter, { completed: false, dueDate: { $lt: now } });
    else if (status === 'upcoming') Object.assign(filter, { completed: false, dueDate: { $gte: now } });

    if (PRIORITIES.includes(priority)) filter.priority = priority;

    if (q && String(q).trim()) {
      const safe = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ title: new RegExp(safe, 'i') }, { description: new RegExp(safe, 'i') }];
    }

    const sorts = {
      due: { completed: 1, dueDate: 1, createdAt: -1 },
      newest: { createdAt: -1 },
      priority: { priority: 1 },
    };
    let tasks = await Task.find(filter).sort(sorts[sort] || sorts.due);

    if (sort === 'priority') {
      const rank = { high: 0, medium: 1, low: 2 };
      tasks = tasks.sort((a, b) => rank[a.priority] - rank[b.priority]);
    } else if (sort === 'due') {
      // Put tasks without a due date after those with one
      tasks = tasks.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate - b.dueDate;
      });
    }
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/stats -> counts for the overview cards
router.get('/stats', async (req, res, next) => {
  try {
    const now = new Date();
    const mine = { user: req.user._id };
    const [pending, completed, overdue, upcoming] = await Promise.all([
      Task.countDocuments({ ...mine, completed: false }),
      Task.countDocuments({ ...mine, completed: true }),
      Task.countDocuments({ ...mine, completed: false, dueDate: { $lt: now } }),
      Task.countDocuments({ ...mine, completed: false, dueDate: { $gte: now } }),
    ]);
    res.json({ pending, completed, overdue, upcoming, total: pending + completed });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { data, error } = parseTask(req.body);
    if (error) return res.status(400).json({ message: error });
    const task = await Task.create({ ...data, user: req.user._id });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne(owned(req));
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { data, error } = parseTask(req.body, { partial: true });
    if (error) return res.status(400).json({ message: error });
    const task = await Task.findOneAndUpdate(owned(req), data, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tasks/:id/complete  body: { completed: true|false }  (complete / reopen)
router.patch('/:id/complete', async (req, res, next) => {
  try {
    const completed = Boolean(req.body.completed);
    const task = await Task.findOneAndUpdate(
      owned(req),
      { completed, completedAt: completed ? new Date() : null },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete(owned(req));
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
