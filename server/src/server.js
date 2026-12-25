import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import auth from './auth.js';
import tutor from './tutor.js';
import study from './study.js';
import account from './account.js';
import community from './community.js';
import cards from './cards.js';
import papers from './papers.js';
import solver from './solver.js';
import { requireUser } from './auth.js';

for (const key of ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL', 'GROQ_API_KEY', 'GROQ_MODEL', 'GROQ_VISION_MODEL']) {
  if (!process.env[key]) throw new Error(`Missing ${key} in server/.env`);
}

const app = express();
app.set('trust proxy', 1); // Render puts a proxy in front of the app
app.get('/health', (req, res) => res.send('ok'));
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
// Photos need a bigger body limit, and only logged-in users may send one
app.use('/api/v1/solver', cookieParser(), requireUser, express.json({ limit: '4mb' }), solver);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), auth);
app.use('/api/v1/tutor', tutor);
app.use('/api/v1/study/cards', cards);
app.use('/api/v1/study', study);
app.use('/api/v1/account', account);
app.use('/api/v1/community', community);
app.use('/api/v1/papers', papers);

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(process.env.PORT || 5000, () => console.log('Trainer API is running'));
