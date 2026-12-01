import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import { fileURLToPath } from 'node:url';
import { existsSync, mkdirSync } from 'node:fs';

import { ZodError } from 'zod';

import { db } from './config/db.js';
import { api } from './routes/api.js';

const app = express();

const PORT = process.env.PORT || 4000;
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const dist = fileURLToPath(
  new URL('../frontend/dist', import.meta.url)
);

app.locals.uploadDir = fileURLToPath(
  new URL('./uploads', import.meta.url)
);

mkdirSync(app.locals.uploadDir, { recursive: true });

// Security
app.disable('x-powered-by');

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    }
  })
);

// CORS
app.use(
  cors({
    origin,
    credentials: true
  })
);

// API middleware
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');

  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    req.get('origin') &&
    req.get('origin') !== origin
  ) {
    return res.status(403).json({
      error: 'Origin not allowed'
    });
  }

  next();
});

// JSON
app.use(
  express.json({
    limit: '32kb'
  })
);

// Uploads
app.use(
  '/uploads',
  express.static(app.locals.uploadDir, {
    index: false
  })
);

// API routes
app.use('/api', api);

// API not found
app.use('/api', (req, res) => {
  res.status(404).json({
    error: 'API route not found'
  });
});

// Frontend
if (existsSync(dist)) {
  app.use(express.static(dist));

  app.get('/{*path}', (req, res) => {
    res.sendFile(`${dist}/index.html`);
  });
}

// Error handling
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error('SERVER ERROR:', err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: err.issues
        .map((i) => `${i.path.join('.') || 'Input'}: ${i.message}`)
        .join('; ')
    });
  }

  if (err.code === '23505') {
    return res.status(409).json({
      error: 'That name or email already exists'
    });
  }

  if (err.code === '23503') {
    return res.status(409).json({
      error: 'This category is in use or no longer exists'
    });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({
      error: 'Select one image of up to 5 MB'
    });
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      error: err.message || 'Invalid request'
    });
  }

  return res.status(500).json({
    error: err.message || 'Unexpected server error'
  });
});

// Database connection
try {
  await db.query('SELECT 1');

  console.log('Database connected successfully');

  const server = app.listen(PORT, () => {
    console.log(`ShopEase API ready on port ${PORT}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      server.close(async () => {
        await db.end();
        process.exit(0);
      });
    });
  }
} catch (error) {
  console.error('DATABASE CONNECTION ERROR:', error);
  process.exit(1);
}