import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import redisClient from '../config/redis.js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load the Lua script
const luaScriptPath = path.join(__dirname, '../scripts/rateLimit.lua');
const luaScript = fs.readFileSync(luaScriptPath, 'utf8');

// Configuration
const LIMIT_MAX = parseInt(process.env.LIMIT_MAX || '100', 10);
const LIMIT_WINDOW_MS = (parseInt(process.env.LIMIT_WINDOW_SECONDS || '60', 10)) * 1000;

export const rateLimiter = async (req, res, next) => {
    // Identity: Use IP (standard for this demo)
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const key = `rate_limit:${ip}`;
    
    const now = Date.now();

    try {
        // Execute Lua script
        // redis.eval(script, numKeys, key1, ..., arg1, ...)
        const [isAllowedStr, countStr, resetTimeStr] = await redisClient.eval(
            luaScript,
            1,
            key,
            now,
            LIMIT_WINDOW_MS,
            LIMIT_MAX
        );

        const isAllowed = isAllowedStr === 'true';
        const currentCount = parseInt(countStr, 10);
        const resetTime = parseInt(resetTimeStr, 10);
        
        // TTL/Remaining calculation
        const remaining = Math.max(0, LIMIT_MAX - currentCount);
        const retryAfterSeconds = Math.ceil((resetTime - now) / 1000);

        // Header Injection
        res.setHeader('X-RateLimit-Limit', LIMIT_MAX);
        res.setHeader('X-RateLimit-Remaining', remaining);
        res.setHeader('X-RateLimit-Reset', resetTime);

        if (!isAllowed) {
            res.setHeader('Retry-After', retryAfterSeconds);
            return res.status(429).json({
                error: 'Too Many Requests',
                message: `Rate limit exceeded. Try again in ${retryAfterSeconds} seconds.`,
                retryAfterSeconds
            });
        }

        next();
    } catch (error) {
        console.error('Rate limiting error:', error);
        // Fallback: allow request if Redis is down (fail-open)
        next();
    }
};
