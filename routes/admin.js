const crypto = require('crypto');
const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const Member = require('../models/Member');
const limit = require('./limit');
const handleError = require('./errors');
const membershipForm = require('../pdf/membershipForm');
const membersList = require('../pdf/membersList');

// Login cookie = expiry time + signature. Restarting the server logs the admin out.
const KEY = crypto.randomBytes(32);
const sign = (value) => crypto.createHmac('sha256', KEY).update(value).digest('hex');
const digest = (value) => crypto.createHash('sha256').update(value).digest();
const cookie = (req) => ({ httpOnly: true, sameSite: 'strict', secure: req.secure });

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

router.post('/login', limit(10, 15), (req, res) => {
  const same = (given, real) => crypto.timingSafeEqual(digest(String(given ?? '')), digest(real));
  const userOk = same(req.body?.username, process.env.ADMIN_USERNAME);
  const passwordOk = same(req.body?.password, process.env.ADMIN_PASSWORD);
  if (!userOk || !passwordOk) return res.status(401).json({ error: 'Wrong username or password.' });
  const expires = String(Date.now() + 8 * 3600000);
  res.cookie('session', `${expires}.${sign(expires)}`, cookie(req));
  res.json({ ok: true });
});

router.use((req, res, next) => {
  const match = /(?:^|;\s*)session=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie || '');
  if (match && Number(match[1]) > Date.now() && crypto.timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])))) return next();
  res.status(401).json({ error: 'Please log in.' });
});

router.post('/logout', (req, res) => { res.clearCookie('session', cookie(req)); res.json({ ok: true }); });

const getMembers = () => Member.find().sort({ createdAt: 1 }).lean();

router.get('/members', async (req, res, next) => {
  try { res.json(await getMembers()); } catch (err) { next(err); }
});

router.get('/members.pdf', async (req, res, next) => {
  try { membersList(res, await getMembers()); } catch (err) { next(err); }
});

// Finds the member named in the address, or replies "not found".
router.param('id', async (req, res, next, id) => {
  try {
    req.member = isValidObjectId(id) ? await Member.findById(id) : null;
    if (!req.member) return res.status(404).json({ error: 'Member not found.' });
    next();
  } catch (err) { next(err); }
});

router.get('/members/:id/form.pdf', (req, res) => membershipForm(res, req.member));

router.put('/members/:id', async (req, res, next) => {
  try {
    req.member.set(Member.fromRequest(req.body)); // the member ID cannot be changed
    await req.member.save();
    res.json({ ok: true });
  } catch (err) { handleError(err, res, next); }
});

router.delete('/members/:id', async (req, res, next) => {
  try {
    await req.member.deleteOne();
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
