const crypto = require('crypto');
const router = require('express').Router();
const Member = require('../models/Member');
const membershipForm = require('../pdf/membershipForm');
const limit = require('./limit');
const handleError = require('./errors');

// A signed link lets only the person who just registered download their form.
const KEY = crypto.randomBytes(32);
const sign = (value) => crypto.createHmac('sha256', KEY).update(value).digest('hex');

// Public: the number of members only, never their details.
router.get('/count', async (req, res, next) => {
  try { res.json({ count: await Member.countDocuments() }); } catch (err) { next(err); }
});

router.post('/', limit(30, 15), async (req, res, next) => {
  if (req.body?.consent !== true) return res.status(400).json({ error: 'Please tick the consent box.' });
  try {
    const member = new Member(Member.fromRequest(req.body));
    await member.validate();
    if (await Member.exists({ email: member.email })) return res.status(409).json({ error: 'This email is already registered.' });
    member.memberId = await Member.nextId();
    await member.save();

    const value = `${member._id}.${Date.now() + 3600000}`; // valid for 1 hour
    res.status(201).json({
      message: 'Registration successful. Welcome, comrade!',
      memberId: member.memberId,
      formUrl: `/api/members/form/${value}.${sign(value)}`
    });
  } catch (err) { handleError(err, res, next); }
});

router.get('/form/:token', async (req, res, next) => {
  const [id, expires, signature = ''] = req.params.token.split('.');
  const expected = sign(`${id}.${expires}`);
  const valid = signature.length === expected.length
    && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    && Number(expires) > Date.now();
  if (!valid) return res.status(403).send('This download link has expired. Ask the caucus admin for your form.');
  try {
    const member = await Member.findById(id);
    if (!member) return res.status(404).send('Member not found.');
    res.set('Cache-Control', 'no-store');
    membershipForm(res, member);
  } catch (err) { next(err); }
});

module.exports = router;
