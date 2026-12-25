import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { OAuth2Client } from 'google-auth-library';

const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: String, // empty for Google accounts
  googleId: String,
}, { timestamps: true }));

const cookie = {
  httpOnly: true,
  sameSite: 'lax', // we will revisit this when we deploy
  secure: process.env.NODE_ENV === 'production',
};

function signIn(res, user) {
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie('token', token, { ...cookie, maxAge: 24 * 60 * 60 * 1000 });
  res.json({ user: { name: user.name, email: user.email } });
}

// Daily cap on AI requests per student. It resets if the server restarts.
const used = new Map();
const aiRoute = /^\/api\/v1\/(tutor|solver|study\/(explain|teachback|quizzes|cards))\/?(\?|$)/;
const DAILY_LIMIT = 100;

export function requireUser(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id;
    if (req.method === 'POST' && aiRoute.test(req.originalUrl)) {
      const key = `${new Date().toDateString()}:${req.userId}`;
      if ((used.get(key) || 0) >= DAILY_LIMIT) {
        return res.status(429).json({ message: 'You have reached today’s AI limit. Come back tomorrow.' });
      }
      used.set(key, (used.get(key) || 0) + 1);
    }
    next();
  } catch {
    res.status(401).json({ message: 'Please log in.' });
  }
}

const router = Router();
const isText = (...values) => values.every((v) => typeof v === 'string' && v.trim());

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!isText(name, email, password) || password.length < 8) {
    return res.status(400).json({ message: 'Enter your name, email and a password of 8+ characters.' });
  }
  if (await User.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: 'That email is already registered. Try logging in.' });
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  signIn(res, user);
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = isText(email, password) && await User.findOne({ email: email.trim().toLowerCase() });
  if (!user?.password || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  signIn(res, user);
});

const google = new OAuth2Client();

router.post('/google', async (req, res) => {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) return res.status(503).json({ message: 'Google login is not set up yet.' });
  let profile;
  try {
    const ticket = await google.verifyIdToken({ idToken: req.body?.credential, audience });
    profile = ticket.getPayload();
  } catch (err) {
    console.error('Google login error:', err.message);
  }
  if (!profile?.email_verified) return res.status(401).json({ message: 'Google login failed. Try again.' });

  const email = profile.email.toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ name: profile.name || email.split('@')[0], email, googleId: profile.sub });
  } else if (!user.googleId) {
    // Password signups never proved they own this email, so Google takes over
    user.googleId = profile.sub;
    user.password = undefined;
    await user.save();
  } else if (user.googleId !== profile.sub) {
    return res.status(401).json({ message: 'This email is linked to another Google account.' });
  }
  signIn(res, user);
});

router.get('/me', async (req, res) => {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ message: 'Please log in.' });
    res.json({ user: { name: user.name, email: user.email } });
  } catch {
    res.status(401).json({ message: 'Please log in.' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', cookie).json({ message: 'Logged out' });
});

export default router;
