import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI } from '@google/genai';
import { requireUser } from './auth.js';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: { type: String, enum: ['student', 'tutor'], required: true },
  text: { type: String, required: true },
}, { timestamps: true });
const Message = mongoose.model('Message', schema);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const rules = `You are Trainer, a patient study tutor. Answer in simple English.
Explain the idea first, then work through an example. If the question is unclear, ask.
Say so when you are not sure.`;

const limit = rateLimit({ windowMs: 60 * 1000, limit: 8, keyGenerator: (req) => req.userId,
  message: { message: 'Too many questions at once. Wait a minute.' } });

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  const [messages, asked] = await Promise.all([
    Message.find({ user: req.userId }).sort({ _id: -1 }).limit(50),
    Message.countDocuments({ user: req.userId, role: 'student' }),
  ]);
  res.json({ messages: messages.reverse(), asked });
});

router.post('/', limit, async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  if (!question || question.length > 4000) {
    return res.status(400).json({ message: 'Write a question under 4000 characters.' });
  }

  // Only recent messages go to the model, which keeps cost under control
  const recent = await Message.find({ user: req.userId }).sort({ _id: -1 }).limit(8);
  const history = recent.reverse().map((m) => `${m.role}: ${m.text}`).join('\n\n');

  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  let answer = '';
  try {
    const stream = await ai.interactions.create({
      model: process.env.GEMINI_MODEL,
      system_instruction: rules,
      input: `${history}\n\nstudent: ${question}`,
      store: false,
      stream: true,
    });
    for await (const event of stream) {
      if (res.destroyed) return;
      if (event.event_type === 'step.delta' && event.delta.type === 'text') {
        answer += event.delta.text;
        send({ text: event.delta.text });
      }
    }
    if (!answer) throw new Error('Empty answer from the model');
    await Message.create({ user: req.userId, role: 'student', text: question });
    await Message.create({ user: req.userId, role: 'tutor', text: answer });
    send({ done: true });
  } catch (err) {
    console.error('Tutor error:', err.message);
    send({ error: 'The tutor could not answer. Please try again.' });
  }
  res.end();
});

export default router;
