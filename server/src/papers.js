import { Router } from 'express';
import mongoose from 'mongoose';
import { requireUser } from './auth.js';

const exams = ['JEE Main', 'NEET', 'GATE', 'AKTU', 'UPSC'];
const Pyq = mongoose.model('Pyq', new mongoose.Schema({
  exam: String, year: Number, subject: String, question: String,
  options: [String], answer: String, source: String,
}).index({ exam: 1, year: -1, subject: 1 }));

// Only the owner of the site may add papers
async function isAdmin(userId) {
  const user = await mongoose.model('User').findById(userId);
  return !!user && user.email === process.env.ADMIN_EMAIL?.toLowerCase();
}
const text = (v) => typeof v === 'string' && v.trim().length > 0;
const valid = (q) => q && exams.includes(q.exam) && Number.isInteger(q.year) && q.year >= 2000 && q.year <= 2035
  && [q.subject, q.question, q.answer].every(text) && text(q.source) && q.source.startsWith('https://')
  && Array.isArray(q.options) && q.options.every(text);

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  const exam = exams.includes(req.query.exam) ? req.query.exam : exams[0];
  const filter = { exam };
  const year = Number(req.query.year);
  if (year) filter.year = year;
  const subject = typeof req.query.subject === 'string' ? req.query.subject.trim().slice(0, 100) : '';
  if (subject) filter.subject = new RegExp(subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [items, total, canImport] = await Promise.all([
    Pyq.find(filter).sort({ year: -1, _id: 1 }).skip((page - 1) * 10).limit(10),
    Pyq.countDocuments(filter),
    isAdmin(req.userId),
  ]);
  res.json({ items, pages: Math.ceil(total / 10), canImport });
});

router.post('/', async (req, res) => {
  if (!(await isAdmin(req.userId))) return res.status(403).json({ message: 'Only the admin can add papers.' });
  const list = req.body;
  if (!Array.isArray(list) || !list.length || !list.every(valid)) {
    return res.status(400).json({ message: 'The file has a missing or wrong field.' });
  }
  await Pyq.bulkWrite(list.map(({ exam, year, subject, question, options, answer, source }) => ({
    updateOne: { filter: { exam, year, question }, update: { $set: { subject, options, answer, source } }, upsert: true },
  })));
  res.json({ saved: list.length });
});

export default router;
