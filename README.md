# Distributed API Rate Limiter

A high-performance, distributed API rate-limiting middleware built with **Node.js**, **Express**, and **Redis**. It uses a **Sliding Window Log** algorithm implemented via atomic **Lua scripts** to ensure accuracy and prevent race conditions across multiple server instances.

## Features

- **Distributed**: Uses Redis as a shared state to synchronize limits across multiple server nodes.
- **Accurate**: Implements a sliding window rather than a fixed window to prevent request bursting at window boundaries.
- **Atomic**: Uses Lua scripts to ensure all operations (check, increment, expiry) are performed as a single unit.
- **Fail-Open**: Designed to allow requests through if the Redis service is unavailable, ensuring maximum uptime.
- **Standard Headers**: Injects `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` into responses.

## Tech Stack

- **Node.js** (v16+)
- **Express.js** (Web framework)
- **Redis** (Data store for rate limiting)
- **Lua** (Atomic logic)
- **Jest & Supertest** (Testing)
- **Artillery** (Load testing)

## Getting Started

### 1. Prerequisites

- Node.js installed
- Redis or Docker installed

### 2. Setup

Clone the repository and install dependencies:

```bash
npm install
```

### 3. Configuration

Create a `.env` file in the root directory:

```env
PORT=3000
REDIS_URL=redis://localhost:6379
LIMIT_MAX=100
LIMIT_WINDOW_SECONDS=60
```

### 4. Running the Application

**Using Docker (Recommended for Redis):**
```bash
docker-compose up -d
npm start
```

**Running Locally:**
Ensure Redis is running on port 6379, then:
```bash
npm start
```

## Testing

### Automated Unit/Integration Tests
Runs the test suite using Jest and `ioredis-mock`.
```bash
npm test
```

### Performance Load Testing
Stress test the rate limiter using Artillery:
```bash
# Ensure server is running first
npx artillery run tests/performance.yml
```

## API Endpoints

- `GET /health`: Health check (Excluded from rate limiting).
- `GET /api/resource`: A protected resource subject to rate limiting.
