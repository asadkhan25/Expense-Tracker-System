import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import config from './config/index.js';
import errorHandler from './middleware/errorHandler.js';
import AppError from './utils/AppError.js';
import {
  auth_Routes,
  transaction_Routes,
  account_Routes,
  category_Routes,
  budget_Routes,
  goal_Routes,
  report_Routes,
  dashboard_Routes,
  reminder_Routes,
  splitTransaction_Routes,
  subscription_Routes,
  investment_Routes,
  tax_Routes,
  currency_Routes,
  insight_Routes,
  ocr_Routes,
} from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust reverse proxy headers (required for rate-limit behind Vercel/proxies)
app.set('trust proxy', 1);

// Create uploads directory if it doesn't exist
const uploadsDir = path.isAbsolute(config.upload.dir)
  ? config.upload.dir
  : path.join(__dirname, '..', config.upload.dir);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors());

// Rate limiting configuration
// Disabled in development, enabled in production
if (config.nodeEnv !== 'development') {
  // More lenient for auth routes (login/register)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // 50 requests per 15 minutes for auth (allows multiple attempts)
    message: { error: 'Too many login attempts from this IP, please try again after 15 minutes.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // General API rate limiter
  const apiLimiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    message: { error: 'Too many requests from this IP, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply auth limiter to auth routes
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);

  // Apply general limiter to all other API routes
  app.use('/api', apiLimiter);

  console.log('✅ Rate limiting enabled (production mode)');
} else {
  console.log('⚠️  Rate limiting disabled (development mode)');
}

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Static files (for uploaded receipts)
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// API Routes
app.use('/api/auth', auth_Routes);
app.use('/api/transactions', transaction_Routes);
app.use('/api/accounts', account_Routes);
app.use('/api/categories', category_Routes);
app.use('/api/budgets', budget_Routes);
app.use('/api/goals', goal_Routes);
app.use('/api/reports', report_Routes);
app.use('/api/dashboard', dashboard_Routes);
app.use('/api/reminders', reminder_Routes);
app.use('/api/split-transactions', splitTransaction_Routes);
app.use('/api/subscriptions', subscription_Routes);
app.use('/api/investments', investment_Routes);
app.use('/api/tax', tax_Routes);
app.use('/api/currency', currency_Routes);
app.use('/api/insights', insight_Routes);
app.use('/api/ocr', ocr_Routes);

// 404 handler
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

// Global error handler
app.use(errorHandler);

export default app;
