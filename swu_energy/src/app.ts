import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config/env';
import logger from './utils/logger';
import {
  responseFormatter,
  errorHandler,
  notFoundHandler,
  requestLogger,
} from './middlewares';

const app: Application = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: config.cors.origin }));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Response formatter middleware
app.use(responseFormatter);

// Logging middleware
if (config.env !== 'test') {
  app.use(
    morgan('combined', {
      stream: {
        write: (message: string) => logger.info(message.trim()),
      },
    })
  );
  app.use(requestLogger);
}

// Health check endpoint
app.get('/health', (_req, res) => {
  res.success({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// API routes
import routes from './routes';
app.use(config.apiPrefix, routes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

export default app;
