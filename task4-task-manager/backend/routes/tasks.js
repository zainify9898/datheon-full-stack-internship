const express = require('express');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// All task routes are protected — a user only ever sees their own tasks.
router.use(auth);

const STATUSES = ['todo', 'in-progress', 'done'];
const PRIORITIES = ['high', 'medium', 'low'];

function publicTask(t) {
  return {
    id: t._id.toString(),
    title: t.title,
    description: t.description || '',
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : null,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt
  };
}

function validateTaskInput(body, partial = false) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (!body.title || !String(body.title).trim()) errors.push('Title is required.');
    else if (String(body.title).length > 200) errors.push('Title must be 200 characters or fewer.');
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    errors.push('Status must be one of: todo, in-progress, done.');
  }
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) {
    errors.push('Priority must be one of: high, medium, low.');
  }
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
    if (Number.isNaN(Date.parse(body.dueDate))) errors.push('Due date is not a valid date.');
  }
  if (body.description !== undefined && String(body.description).length > 2000) {
    errors.push('Description must be 2000 characters or fewer.');
  }
  return errors;
}

// GET /api/tasks — list own tasks. Filters: ?status=todo|in-progress|done
//   ?priority=high|medium|low  ?search=text (matches title + description)
router.get('/', async (req, res) => {
  try {
    const query = { userId: req.user.id };
    if (req.query.status && STATUSES.includes(req.query.status)) query.status = req.query.status;
    if (req.query.priority && PRIORITIES.includes(req.query.priority)) query.priority = req.query.priority;
    if (req.query.search && String(req.query.search).trim()) {
      const term = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } }
      ];
    }
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    return res.json(tasks.map(publicTask));
  } catch (err) {
    console.error('List tasks error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// POST /api/tasks — create a task
router.post('/', async (req, res) => {
  const errors = validateTaskInput(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({
      userId: req.user.id,
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null
    });
    return res.status(201).json(publicTask(task));
  } catch (err) {
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(' ') });
    }
    console.error('Create task error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// PUT /api/tasks/:id — update a task (title, description, status, priority, dueDate)
router.put('/:id', async (req, res) => {
  const errors = validateTaskInput(req.body || {}, true);
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    const { title, description, status, priority, dueDate } = req.body;
    if (title !== undefined) task.title = String(title).trim();
    if (description !== undefined) task.description = String(description).trim();
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
    await task.save();
    return res.json(publicTask(task));
  } catch (err) {
    if (err && err.name === 'CastError') return res.status(404).json({ error: 'Task not found.' });
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(' ') });
    }
    console.error('Update task error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// DELETE /api/tasks/:id — delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    return res.json({ message: 'Task deleted.', id: task._id.toString() });
  } catch (err) {
    if (err && err.name === 'CastError') return res.status(404).json({ error: 'Task not found.' });
    console.error('Delete task error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// PATCH /api/tasks/:id/toggle — done <-> todo (a done task goes back to todo)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    task.status = task.status === 'done' ? 'todo' : 'done';
    await task.save();
    return res.json(publicTask(task));
  } catch (err) {
    if (err && err.name === 'CastError') return res.status(404).json({ error: 'Task not found.' });
    console.error('Toggle task error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;
