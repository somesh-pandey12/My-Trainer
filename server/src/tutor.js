import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import Groq from 'groq-sdk';
import { requireUser } from './auth.js';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: { type: String, enum: ['student', 'tutor'], required: true },
  text: { type: String, required: true },
}, { timestamps: true });
const Message = mongoose.model('Message', schema);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const rules = `You are Trainer, a patient study tutor.
Reply in the same language and script as the student's latest message. Hindi in Devanagari gets Hindi,
Hindi typed in English letters gets Hinglish, English gets English, and the same for other languages.
Keep technical terms in English. If the student asks for a language, use it.
Explain the idea first, then work through an example. Write maths in LaTeX using $...$.
If the question is unclear, ask. Say so when you are not sure.`;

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
  const history = recent.reverse().map((m) => ({
    role: m.role === 'tutor' ? 'assistant' : 'user',
    content: m.text,
  }));

  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  res.flushHeaders();
  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  const signal = AbortSignal.timeout(45000);
  let answer = '';
  try {
    const stream = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,
      messages: [{ role: 'system', content: rules }, ...history, { role: 'user', content: question }],
      reasoning_effort: 'low',
      include_reasoning: false,
      stream: true,
    }, { signal });
    for await (const chunk of stream) {
      if (res.destroyed) return;
      const text = chunk.choices[0]?.delta?.content;
      if (text) {
        answer += text;
        send({ text });
      }
    }
    if (signal.aborted || !answer) throw new Error('No complete answer from Groq');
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
