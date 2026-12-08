// Turns database errors into messages a person can understand.
module.exports = (err, res, next) => {
  if (err.code === 11000 && err.keyPattern?.email) return res.status(409).json({ error: 'This email is already registered.' });
  if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors)[0].message });
  next(err);
};
