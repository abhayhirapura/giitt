import app from './app';
import { connectDB } from './config/db';
import { logger } from './config/logger';
import { env } from './config/env';

const PORT = env.PORT;

// Connect to MongoDB first before starting server
connectDB().then(() => {
  const server = app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT} in ${env.NODE_ENV} mode`);
  });

  const handleTermination = (signal: string) => {
    logger.warn(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('Process terminated.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => handleTermination('SIGTERM'));
  process.on('SIGINT', () => handleTermination('SIGINT'));
}).catch((err) => {
  logger.error('Failed to initialize database connection. Exiting...');
  process.exit(1);
});
