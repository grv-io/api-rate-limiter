import express from 'express';
import { rateLimiter } from './middleware/rateLimiter.js';

const app = express();

app.use(express.json());

// Public route - No Rate Limiting
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Rate Limiter Service is running' });
});

// Protected route - Subject to Global Rate Limiting
app.use(rateLimiter);

app.get('/api/resource', (req, res) => {
    res.json({
        success: true,
        message: 'Access granted. This request was rate-limited.',
        data: {
            id: 1,
            name: 'Sensitive Data'
        }
    });
});

export default app;
