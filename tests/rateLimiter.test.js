import { jest } from '@jest/globals';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mocking ioredis-mock since we don't have a real Redis in the test environment easily
// and ioredis-mock handles basic Lua if we define the behavior.
jest.unstable_mockModule('../src/config/redis.js', async () => {
    const RedisMock = (await import('ioredis-mock')).default;
    const client = new RedisMock();
    const data = {};
    
    // Minimal mock for the eval call since ioredis-mock's Lua engine is limited
    client.eval = jest.fn(async (script, numKeys, key, now, window, limit) => {
        // Simple mock logic: just track counts in memory for the test
        if (!data[key]) data[key] = [];
        
        const timestamp = parseInt(now);
        const windowMs = parseInt(window);
        const maxLimit = parseInt(limit);
        
        // Remove old
        data[key] = data[key].filter(t => t > timestamp - windowMs);
        
        const count = data[key].length;
        const allowed = count < maxLimit;
        
        if (allowed) {
            data[key].push(timestamp);
        }
        
        const resetTime = (data[key][0] || timestamp) + windowMs;
        
        return [allowed ? 'true' : 'false', (count + (allowed ? 1 : 0)).toString(), resetTime.toString()];
    });
    
    return { default: client };
});

const { default: app } = await import('../src/app.js');

describe('Rate Limiter Middleware', () => {
    it('should allow requests and return correct headers', async () => {
        const res = await request(app).get('/api/resource');
        
        expect(res.status).toBe(200);
        expect(res.headers['x-ratelimit-limit']).toBeDefined();
        expect(res.headers['x-ratelimit-remaining']).toBeDefined();
        expect(res.headers['x-ratelimit-reset']).toBeDefined();
    });

    it('should decrease remaining requests count', async () => {
        const res1 = await request(app).get('/api/resource');
        const remaining1 = parseInt(res1.headers['x-ratelimit-remaining']);
        
        const res2 = await request(app).get('/api/resource');
        const remaining2 = parseInt(res2.headers['x-ratelimit-remaining']);
        
        expect(remaining2).toBe(remaining1 - 1);
    });

    it('should return 429 when limit is exceeded', async () => {
        // Scenario: Max limit 100, we hit it
        // We'll simulate hitting the limit by calling it many times or mocking the response
        
        // Let's use a smaller limit for test if possible, 
        // but since it's from process.env, we'll just mock the next call to fail
        const { default: redisClient } = await import('../src/config/redis.js');
        
        redisClient.eval.mockResolvedValueOnce(['false', '101', Date.now() + 60000]);

        const res = await request(app).get('/api/resource');
        
        expect(res.status).toBe(429);
        expect(res.body.error).toBe('Too Many Requests');
        expect(res.headers['retry-after']).toBeDefined();
    });

    it('should allow access to health route without rate limiting headers', async () => {
        const res = await request(app).get('/health');
        
        expect(res.status).toBe(200);
        expect(res.headers['x-ratelimit-limit']).toBeUndefined();
    });
});
