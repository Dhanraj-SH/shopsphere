import express from 'express';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import errorMiddleware from './middleware/errorMiddleware.js';
import notFoundMiddleware from './middleware/notFoundMiddleware.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(compression({ threshold: 1024 }));
app.use(express.json({ limit: '64kb' }));
app.use('/api', globalLimiter);

app.get('/api/health', (_req, res) => {
    res.status(200).json({
        data: {status: 'ok'}
    });
});

app.use('/api/products', productRoutes);
app.use('/api/auth', userRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;