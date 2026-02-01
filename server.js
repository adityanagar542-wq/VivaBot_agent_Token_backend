import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = process.env.PORT || 5000;

// Require minimal env
if (!process.env.GEMINI_API_KEY) {
  console.error('Missing required env: GEMINI_API_KEY');
  process.exit(1);
}
if (!process.env.SERVICE_API_KEY) {
  console.warn('SERVICE_API_KEY not set — the token endpoint will be unprotected');
}

// Basic middleware
app.set('trust proxy', 1);
app.use(helmet());
app.use(compression());
const allowed = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim()) : [];
app.use(cors({ origin: (origin, cb) => (!origin || allowed.length === 0 || allowed.includes(origin)) ? cb(null, true) : cb(new Error('Not allowed by CORS')) }));
app.use(express.json({ limit: '10kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// GenAI client
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: 'v1alpha' });

// Health
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// Optional service key protection
function requireServiceKey(req, res, next) {
  if (!process.env.SERVICE_API_KEY) return next();
  const key = req.header('x-service-key') || req.query.api_key;
  if (key === process.env.SERVICE_API_KEY) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

app.post('/api/voice/generate-token', requireServiceKey, async (_req, res) => {
  try {
    const expireTime = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const tokenResponse = await genAI.authTokens.create({ config: { uses: 1, expireTime } });
    return res.json({ token: tokenResponse.name, expiresAt: tokenResponse.expireTime });
  } catch (err) {
    console.error('Token generation failed', err);
    return res.status(500).json({ error: 'Token generation failed' });
  }
});

const server = app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

// Graceful shutdown
function shutdown(signal) {
  console.log(`Received ${signal}; shutting down...`);
  server.close(() => {
    console.log('Closed remaining connections');
    process.exit(0);
  });
  setTimeout(() => {
    console.error('Forcing shutdown');
    process.exit(1);
  }, 30_000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
