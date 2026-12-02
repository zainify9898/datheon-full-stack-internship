const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check — also used by Render to confirm the service is up.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri && process.env.USE_MEMORY_DB !== 'true') {
    console.error('Missing MONGODB_URI. Copy .env.example to .env and add your MongoDB Atlas connection string,');
    console.error('or set USE_MEMORY_DB=true to run against a temporary in-memory MongoDB (local testing only).');
    process.exit(1);
  }

  if (process.env.USE_MEMORY_DB === 'true') {
    // TEST STAND-IN ONLY: downloads a MongoDB binary once and runs it in memory.
    // Never used in production — real deployments use MONGODB_URI (Atlas).
    console.log('USE_MEMORY_DB=true — starting temporary in-memory MongoDB (local testing only)…');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    console.log('In-memory MongoDB running (data is lost when the server stops).');
  } else {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB.');
  }

  app.listen(PORT, () => {
    console.log(`Task Manager API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
