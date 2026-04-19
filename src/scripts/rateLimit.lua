local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])

-- 1. Remove requests older than the window
redis.call('ZREMRANGEBYSCORE', key, 0, now - window)

-- 2. Count requests in the current window
local count = redis.call('ZCARD', key)

-- 3. Determine if the request is allowed
local allowed = count < limit

if allowed then
    -- Current request is allowed, record it
    redis.call('ZADD', key, now, now)
    count = count + 1
end

-- 4. Set expiry to ensure key is deleted if no activity
redis.call('PEXPIRE', key, window)

-- 5. Calculate reset time (when the oldest request leaves the window)
local oldest_entry = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
local reset_time

if #oldest_entry > 0 then
    -- The next request slot will open at: oldest_timestamp + window
    reset_time = tonumber(oldest_entry[2]) + window
else
    -- If window is empty, reset is just current window duration from now
    reset_time = now + window
end

return {tostring(allowed), tostring(count), tostring(reset_time)}
