import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { requestLogger } from './utils/logger.js';
import { initCache } from './services/cache.service.js';

const app = express();

// Inicializar cache
initCache();

// Middlewares
app.use(cors());
app.use(express.json());

// Logging de requisições
app.use(requestLogger);

app.use('/api', routes);

// Middleware de erro deve ser o último
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
