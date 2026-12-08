const mongoose = require('mongoose');

const text = (label, max = 150) => ({
  type: String,
  trim: true,
  required: [true, `Please fill in the ${label}.`],
  maxlength: [max, `The ${label} is too long.`]
});

const memberSchema = new mongoose.Schema({
  memberId: { type: String, unique: true, sparse: true }, // set by the system, e.g. NNCC-0001
  fullName: text('full name', 100),
  email: { ...text('email', 120), lowercase: true, unique: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email.'] },
  phone: { ...text('phone number', 20), match: [/^(\+?254|0)[17]\d{8}$/, 'Enter a valid phone number, e.g. 0712345678.'] },
  institution: text('institution'),
  course: text('course'),
  yearOfStudy: { ...text('year of study', 1), enum: { values: ['1', '2', '3', '4', '5', '6'], message: 'Choose the year of study.' } },
  location: text('home location', 100)
}, { timestamps: true });

// A counter in the database, so two people can never get the same number.
const Counter = mongoose.model('Counter', new mongoose.Schema({ _id: String, seq: Number }));

memberSchema.statics.nextId = async function () {
  const counter = await Counter.findOneAndUpdate({ _id: 'member' }, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return `NNCC-${String(counter.seq).padStart(4, '0')}`;
};

// Runs at start-up. Also gives IDs to anyone registered with the earlier version.
memberSchema.statics.prepare = async function () {
  await this.init();
  await Counter.updateOne({ _id: 'member' }, { $setOnInsert: { seq: 0 } }, { upsert: true });
  for (const member of await this.find({ memberId: null }).sort({ createdAt: 1 })) {
    await this.updateOne({ _id: member._id }, { memberId: await this.nextId() });
  }
};

// Reads only the allowed fields from a request.
memberSchema.statics.fromRequest = function (body = {}) {
  const fields = ['fullName', 'email', 'phone', 'institution', 'course', 'yearOfStudy', 'location'];
  const data = Object.fromEntries(fields.map((f) => [f, String(body[f] ?? '').trim()]));
  data.phone = data.phone.replace(/[\s-]/g, '');
  data.email = data.email.toLowerCase();
  return data;
};

module.exports = mongoose.model('Member', memberSchema);
