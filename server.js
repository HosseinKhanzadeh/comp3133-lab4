const path = require('path');
const fs = require('fs');

const envPath = path.join(__dirname, '.env');

// Load .env from same directory as server.js (avoids cwd/encoding issues)
if (fs.existsSync(envPath)) {
  let raw = fs.readFileSync(envPath, 'utf8');
  raw = raw.replace(/^\uFEFF/, ''); // strip BOM
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (key) process.env[key] = value;
    }
  }
}
require('dotenv').config({ path: envPath }); // dotenv can override if needed

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 8081;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('Missing MONGO_URI. Check that .env exists in the project folder with:');
  console.error('  MONGO_URI=your_mongodb_atlas_connection_string');
  console.error('If you edited .env in the editor, save the file (Ctrl+S) and restart.');
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// JSON health check for Postman/automated tests
app.get('/health', (req, res) => {
  res.json({ ok: true, message: 'Users API is running' });
});

// Root: show that the API is running (so the "page" works in a browser)
app.get('/', (req, res) => {
  res.type('html').send(`
    <!DOCTYPE html>
    <html>
      <head><meta charset="utf-8"><title>Users API</title></head>
      <body style="font-family: system-ui; max-width: 600px; margin: 2rem auto; padding: 0 1rem;">
        <h1>Users API</h1>
        <p>Server is running. This is a REST API.</p>
        <p><strong>Endpoints:</strong></p>
        <ul>
          <li><code>POST /users</code> – create a new user (send JSON in the request body)</li>
        </ul>
        <p>Use Postman, curl, or another client to send requests to <code>http://localhost:${PORT}/users</code>.</p>
      </body>
    </html>
  `);
});

// Mount routes
app.use('/users', usersRouter);

// Connect to MongoDB Atlas then start server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log('MongoDB Atlas connected.');
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Stop the other process or set PORT in .env to a different number (e.g. 8082).`);
      } else {
        console.error('Server error:', err.message);
      }
      process.exit(1);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
