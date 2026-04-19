# LinkedIn Post Drafts 🚀

Here are two options for your LinkedIn post. Choose the one that fits your style best!

---

## Option 1: The Technical Focus (Showcasing Architecture)

**Headline:** Solving for Accuracy in Distributed Systems: Building a Sliding Window Rate Limiter.

I just finished building and battle-testing a high-performance **Distributed API Rate Limiter**! 🚀

The challenge with rate limiting in a distributed environment is ensuring that it remains accurate across multiple server instances without creating a performance bottleneck. 

Here’s how I approached it:
🔹 **Stack:** Node.js, Express, and Redis.
🔹 **Algorithm:** Implemented a **Sliding Window Log** for maximum accuracy (unlike fixed windows, which can allow request bursting at the boundary).
🔹 **Atomicity:** Used **Lua scripts** within Redis to ensure that the "check-and-increment" logic happens in a single atomic step, eliminating race conditions.
🔹 **Results:** Ran stress tests using **Artillery**, and the system maintained sub-2ms latency while accurately enforcing limits across 1,200+ concurrent requests.

It was a great experience diving into Lua scripts and seeing how distributed state management behaves under load.

Check out the code here: [INSERT YOUR GITHUB LINK]

#NodeJS #Redis #BackendEngineering #SystemDesign #APIDevelopment

---

## Option 2: The Learning Journey (Build in Public)

**Headline:** From ETIMEDOUT to 100% Successful Rate Limiting. 🛠️

I spent my weekend building a distributed rate limiter for APIs using **Node.js** and **Redis**. 

The coolest part? Using **Lua scripts** to handle sliding window logic directly inside Redis. This keeps everything atomic and incredibly fast.

One of the biggest takeaways from the project was during the testing phase. I initially ran into connection timeouts under load, which taught me a lot about tuning Redis client configurations for "Fail-Open" behavior—ensuring that if the database goes down, your API stays alive.

Final Artillery test results:
✅ 100% stable under load
✅ Atomic logic enforced across distributed instances
✅ ~1.9ms average latency

Check it out on GitHub: [INSERT YOUR GITHUB LINK]

#SoftwareEngineering #LearningJourney #DistributedSystems #Redis #Javascript

---

### 💡 Pro-Tip for Posting:
*   **Visuals:** Attach a screenshot of your successful Artillery test report (the one showing 100 successful 200s and 1100 blocked 429s).
*   **Tagging:** Mention `@Redis` or `@Node.js` to get more visibility.
