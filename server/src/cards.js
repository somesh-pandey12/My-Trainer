import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import Groq from 'groq-sdk';
import { requireUser } from './auth.js';

const Card = mongoose.model('Card', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topic: String, front: String, back: String,
  days: { type: Number, default: 0 }, due: { type: Date, default: Date.now },
}, { timestamps: true }));

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY, timeout: 60000, maxRetries: 1 });
const limit = rateLimit({ windowMs: 60 * 1000, limit: 3, keyGenerator: (req) => req.userId,
  message: { message: 'Wait a minute before making more cards.' } });
const text = (v, max) => typeof v === 'string' && v.trim() && v.length <= max;

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  const [due, total] = await Promise.all([
    Card.find({ user: req.userId, due: { $lte: new Date() } }).sort({ due: 1 }).limit(30),
    Card.countDocuments({ user: req.userId }),
  ]);
  res.json({ due, total });
});

router.post('/', limit, async (req, res) => {
  const { topic } = req.body ?? {};
  if (!text(topic, 200)) return res.status(400).json({ message: 'Enter a topic.' });
  try {
    const reply = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Make 8 accurate revision flashcards, in the language of the topic text. Each front is one short question and each back is a short answer. Return JSON: {"cards":[{"front":"","back":""}]}' },
        { role: 'user', content: topic },
      ],
    });
    const cards = JSON.parse(reply.choices[0].message.content).cards
      .filter((c) => text(c?.front, 500) && text(c?.back, 1000)).slice(0, 8);
    if (!cards.length) throw new Error('No usable cards');
    await Card.insertMany(cards.map(({ front, back }) => ({ user: req.userId, topic, front, back })));
    res.json({ made: cards.length });
  } catch (err) {
    console.error('Cards error:', err.message);
    res.status(502).json({ message: 'Could not make cards. Please try again.' });
  }
});

// Spaced repetition: the better you know a card, the later it comes back
router.post('/:id/review', async (req, res) => {
  const { rating } = req.body ?? {};
  const card = mongoose.isValidObjectId(req.params.id) && await Card.findOne({ _id: req.params.id, user: req.userId });
  if (!card || !['again', 'hard', 'good', 'easy'].includes(rating)) return res.status(400).json({ message: 'Could not save that review.' });
  card.days = Math.min(180, {
    again: 0,
    hard: Math.max(1, Math.round(card.days * 1.2)),
    good: Math.max(2, Math.round(card.days * 2.5)),
    easy: Math.max(4, Math.round(card.days * 3.5)),
  }[rating]);
  card.due = new Date(Date.now() + (card.days ? card.days * 86400000 : 10 * 60000));
  await card.save();
  res.json({ days: card.days });
});

export default router;
