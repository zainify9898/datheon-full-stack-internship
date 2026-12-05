// Vercel serverless entry point for the Task 4 API.
// Reuses the same routes as server.js; connects to Atlas lazily and
// caches the connection across warm invocations.
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const authRoutes = require('../routes/auth');
const taskRoutes = require('../routes/tasks');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

// Lazy Atlas connect — mounted BEFORE the auth/tasks routes so every
// API call waits for the DB (health above stays DB-free on purpose).
let connecting = null;
app.use('/api', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    if (!connecting) connecting = mongoose.connect(process.env.MONGODB_URI);
    try { await connecting; } catch (e) { connecting = null; return next(e); }
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));

module.exports = app;
