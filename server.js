require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const { MONGODB_URI, ADMIN_USERNAME, ADMIN_PASSWORD, PORT = 3000 } = process.env;
if (!MONGODB_URI || !ADMIN_USERNAME || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set MONGODB_URI, ADMIN_USERNAME and ADMIN_PASSWORD (8+ characters) in the .env file.');
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', 1); // for hosts such as Render
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'"
  });
  next();
});
app.use(express.json({ limit: '10kb' }));
app.use('/api/members', require('./routes/members'));
app.use('/api/admin', require('./routes/admin'));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: 'Something went wrong. Please try again.' });
});

mongoose.connect(MONGODB_URI)
  .then(() => require('./models/Member').prepare()) // unique indexes and member IDs
  .then(() => app.listen(PORT, () => console.log(`Site: http://localhost:${PORT}  Admin: http://localhost:${PORT}/admin`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
