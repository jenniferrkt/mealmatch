import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import fetch from 'node-fetch'
import authRouter from './routes/auth.js'

const app = express()
app.use(helmet())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))
app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5173/',
    ],
    credentials: true,
  })
);
app.use(cookieParser())

app.get('/health', (_req, res) => res.json({ ok: true }))
const loginLimiter = rateLimit({ windowMs: 60_000, max: 5 })
app.use('/auth/login', loginLimiter)
app.use('/auth', authRouter)

import { scanMenu } from './controllers/menuController.js';

app.post('/api/scan-menu', scanMenu);
// ------------------------------

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: { code: 'INTERNAL', message: 'Unexpected error' } });
});

export default app;
