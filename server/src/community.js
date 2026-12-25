import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { requireUser } from './auth.js';

const id = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };
const Post = mongoose.model('Post', new mongoose.Schema({
  user: id, name: String, room: String, text: String, reports: [id],
}, { timestamps: true }).index({ room: 1, _id: -1 }));
const Block = mongoose.model('Block', new mongoose.Schema({ user: id, blocked: id }));
const Ban = mongoose.model('Ban', new mongoose.Schema({ user: id }));

const rooms = ['General', 'School', 'B.Tech', 'GATE', 'UPSC'];
const HIDE_AT = 3; // different students who must report a message before it is hidden
// Keep phone numbers, emails and links out, to protect students
const unsafe = /(\d[\s-]?){10,}|\S+@\S+\.\S+|https?:\/\/|www\./i;

const limit = rateLimit({ windowMs: 60 * 1000, limit: 10, keyGenerator: (req) => req.userId,
  message: { message: 'You are sending messages too fast.' } });

async function isAdmin(userId) {
  const user = await mongoose.model('User').findById(userId);
  return !!user && user.email === process.env.ADMIN_EMAIL?.toLowerCase();
}

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  const room = rooms.includes(req.query.room) ? req.query.room : rooms[0];
  const [admin, blocks] = await Promise.all([isAdmin(req.userId), Block.find({ user: req.userId })]);
  const posts = await Post.find({ room, user: { $nin: blocks.map((b) => b.blocked) } }).sort({ _id: -1 }).limit(50);
  res.json({
    admin, blocked: blocks.length,
    posts: posts.reverse()
      .filter((p) => admin || (p.reports.length < HIDE_AT && !p.reports.some((r) => r.equals(req.userId))))
      .map((p) => ({ id: p.id, name: p.name, text: p.text, at: p.createdAt, mine: p.user.equals(req.userId), reports: admin ? p.reports.length : undefined })),
  });
});

router.post('/', limit, async (req, res) => {
  const { room, text } = req.body ?? {};
  const message = typeof text === 'string' ? text.trim() : '';
  if (!rooms.includes(room) || !message || message.length > 500) return res.status(400).json({ message: 'Write up to 500 characters.' });
  if (unsafe.test(message)) return res.status(400).json({ message: 'Do not share phone numbers, emails or links.' });
  if (await Ban.exists({ user: req.userId })) return res.status(403).json({ message: 'You cannot post in discussions.' });
  const user = await mongoose.model('User').findById(req.userId);
  await Post.create({ user: req.userId, name: user.name.split(' ')[0].slice(0, 30), room, text: message });
  res.json({ ok: true });
});

router.post('/unblock', async (req, res) => {
  await Block.deleteMany({ user: req.userId });
  res.json({ ok: true });
});

router.post('/:id/:action', async (req, res) => {
  const post = mongoose.isValidObjectId(req.params.id) && await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'That message is gone.' });
  const { action } = req.params;
  const own = post.user.equals(req.userId);
  const admin = await isAdmin(req.userId);
  if (action === 'report' && !own) await Post.updateOne({ _id: post._id }, { $addToSet: { reports: req.userId } });
  else if (action === 'block' && !own) await Block.updateOne({ user: req.userId, blocked: post.user }, { $setOnInsert: { user: req.userId } }, { upsert: true });
  else if (action === 'delete' && (own || admin)) await post.deleteOne();
  else if (action === 'ban' && admin && !own) {
    await Ban.updateOne({ user: post.user }, { $setOnInsert: { user: post.user } }, { upsert: true });
    await Post.deleteMany({ user: post.user });
  } else return res.status(403).json({ message: 'You cannot do that.' });
  res.json({ ok: true });
});

export default router;
