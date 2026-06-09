import mongoose from 'mongoose';
import { logger } from './logger';
import { env } from './env';

export const connectDB = async (): Promise<void> => {
  const mongoURI = env.MONGODB_URI;

  try {
    mongoose.connection.on('connected', () => {
      logger.info('MongoDB database connection established successfully.');
    });

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting to reconnect...');
    });

    await mongoose.connect(mongoURI, {
      autoIndex: true,
    });
  } catch (error: any) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};
