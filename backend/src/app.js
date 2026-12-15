import express from 'express';

const app = express();

app.use(express.json());

app.get('/api/health', (_req, res) => {
    res.status(200).json({
        data: {status: 'ok'}
    });
});

app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.use((err, _req, res, _next) => {
    res.status(err.status || 500).json({
        error: err.message
    });
});

export default app;