import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/error';
import { logger } from './config/logger';
import { env } from './config/env';
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import interviewRoutes from './routes/interview';
import resumeRoutes from './routes/resume';
import codingRoutes from './routes/coding';
import noteRoutes from './routes/note';
import jobRoutes from './routes/job';
import searchRoutes from './routes/search';
import adminRoutes from './routes/admin';

const app = reportExpress();

function reportExpress() {
  const app = express();

  app.use(helmet());
  app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true
  }));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const morganFormat = env.NODE_ENV === 'development' ? 'dev' : 'combined';
  app.use(morgan(morganFormat, {
    stream: { write: (message) => logger.http(message.trim()) }
  }));

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/coding', codingRoutes);
  app.use('/api/notes', noteRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/search', searchRoutes);
  app.use('/api/admin', adminRoutes);

  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  app.use(errorHandler);

  return app;
}

export default app;
