import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(): Express {
  const app = express();

  // Security HTTP Headers with cross-origin resource policy for uploaded brand assets
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );

  // CORS Configuration
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow all local dev origins or unspecified (like mobile apps/postman)
        if (!origin || config.cors.origin.includes(origin) || origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(null, true); // Permissive in dev
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );

  // Rate Limiting (Dev-friendly and skip health/localhost to prevent accidental 429 lockouts)
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.nodeEnv === 'development' ? 100000 : config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      const ip = req.ip || req.socket.remoteAddress || '';
      return req.path === '/health' || ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || config.nodeEnv === 'development';
    },
    message: {
      success: false,
      error: 'অতিরিক্ত রিকোয়েস্ট পাঠানো হয়েছে। কিছুক্ষণ পর পুনরায় চেষ্টা করুন।'
    }
  });
  app.use('/api', limiter);

  // Body Parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Static File Serving for Uploaded Assets (Branding logos, user media, etc.)
  // Resolves to server/uploads or ./uploads based on execution root
  const directServerUploads = path.resolve(__dirname, '../../uploads');
  const localUploads = path.resolve(process.cwd(), 'uploads');
  const serverPrefixUploads = path.resolve(process.cwd(), 'server/uploads');
  
  let targetUploadsDir = directServerUploads;
  if (fs.existsSync(serverPrefixUploads)) {
    targetUploadsDir = serverPrefixUploads;
  } else if (fs.existsSync(localUploads)) {
    targetUploadsDir = localUploads;
  }

  if (!fs.existsSync(targetUploadsDir)) {
    fs.mkdirSync(targetUploadsDir, { recursive: true });
  }

  app.use('/uploads', express.static(targetUploadsDir));

  // Logging
  app.use(requestLogger);

  // Root welcome
  app.get('/', (req, res) => {
    res.json({
      name: 'AgroHelper REST API Server',
      version: '1.0.0-Phase11',
      status: 'active',
      endpoints: '/api',
      uploads: '/uploads'
    });
  });

  // API Routes
  app.use('/api', routes);

  // 404 Handler
  app.use(notFoundHandler);

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
