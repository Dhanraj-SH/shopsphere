import express from 'express';
import compression from 'compression';
import errorMiddleware from './middleware/errorMiddleware.js';
import notFoundMiddleware from './middleware/notFoundMiddleware.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();

app.use(compression({ threshold: 1024 }));
app.use(express.json());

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