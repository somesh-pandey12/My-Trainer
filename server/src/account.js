import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { requireUser } from './auth.js';

const Feedback = mongoose.model('Feedback', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, message: String,
}, { timestamps: true }));

const limit = rateLimit({ windowMs: 60 * 1000, limit: 3, keyGenerator: (req) => req.userId,
  message: { message: 'Please wait a minute before sending again.' } });

async function isAdmin(id) {
  const user = await mongoose.model('User').findById(id);
  return !!user && user.email === process.env.ADMIN_EMAIL?.toLowerCase();
}

const router = Router();
router.use(requireUser);

router.post('/feedback', limit, async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message || message.length > 1000) return res.status(400).json({ message: 'Write up to 1000 characters.' });
  await Feedback.create({ user: req.userId, message });
  res.json({ message: 'Thank you. Your feedback has been saved.' });
});

router.get('/feedback', async (req, res) => {
  if (!(await isAdmin(req.userId))) return res.json([]);
  res.json(await Feedback.find().sort({ _id: -1 }).limit(50));
});

router.delete('/', async (req, res) => {
  if (req.body?.confirm !== 'DELETE') return res.status(400).json({ message: 'Type DELETE to confirm.' });
  const user = req.userId;
  await Promise.all([...['Message', 'Note', 'Quiz', 'Card', 'Post', 'Block'].map((name) => mongoose.model(name).deleteMany({ user })), Feedback.deleteMany({ user })]);
  await mongoose.model('User').deleteOne({ _id: user });
  res.clearCookie('token').json({ message: 'Account deleted.' });
});

export default router;
