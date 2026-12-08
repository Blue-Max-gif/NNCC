// Slows down spam and password guessing (per IP address).
module.exports = (max, minutes) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    let entry = hits.get(req.ip);
    if (!entry || entry.reset < now) entry = { count: 0, reset: now + minutes * 60000 };
    hits.set(req.ip, entry);
    if (++entry.count > max) return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    next();
  };
};
