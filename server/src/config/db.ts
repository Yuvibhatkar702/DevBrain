import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const connectDB = async (): Promise<void> => {
  try {
    if (env.MONGODB_URI.startsWith('mongodb+srv://')) {
      try {
        // Local/ISP DNS resolvers sometimes refuse SRV queries required by mongodb+srv://
        dns.setServers(['8.8.8.8', '1.1.1.1']);
      } catch (dnsErr) {
        logger.warn(`Could not override DNS servers for SRV lookup: ${dnsErr}`);
      }
    }

    mongoose.connection.on('connected', () => {
      logger.info('MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    let retries = 5;
    while (retries > 0) {
      try {
        await mongoose.connect(env.MONGODB_URI);
        break;
      } catch (err) {
        retries -= 1;
        logger.error(`Failed to connect to MongoDB. Retries left: ${retries}`);
        if (retries === 0) throw err;
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  } catch (error) {
    logger.error(`Could not connect to MongoDB: ${error}`);
    process.exit(1);
  }
};
