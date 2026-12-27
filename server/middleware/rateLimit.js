const buckets = new Map();

const prune = (now) => {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
};

const rateLimit = ({ windowMs, max, keyFn }) => (req, res, next) => {
  const now = Date.now();
  prune(now);
  const key = keyFn ? keyFn(req) : req.ip;
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    res.set("X-RateLimit-Remaining", String(max - 1));
    return next();
  }

  if (bucket.count >= max) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
    res.set("Retry-After", String(retryAfter));
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please wait a moment and try again.",
    });
  }

  bucket.count += 1;
  res.set("X-RateLimit-Remaining", String(max - bucket.count));
  return next();
};

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyFn: (req) => `auth:${req.ip}`,
});

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyFn: (req) => `ai:${req.user?.id || req.ip}`,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  keyFn: (req) => `api:${req.ip}`,
});

module.exports = {
  authLimiter,
  aiLimiter,
  apiLimiter,
};
