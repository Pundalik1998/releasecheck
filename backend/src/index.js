require('dotenv').config();
const express = require('express');
const cors = require('cors');
const releasesRouter = require('./routes/releases');
const { pool } = require('./db');
const { migrate } = require('./migrate-on-start');

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/releases', releasesRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  await migrate();
  app.listen(PORT, () => {
    console.log(`ReleaseCheck API running on port ${PORT}`);
  });
}

start().catch(async (error) => {
  console.error('Failed to start server:', error);
  await pool.end();
  process.exit(1);
});
