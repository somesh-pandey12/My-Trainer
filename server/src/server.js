import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import auth from './auth.js';
import tutor from './tutor.js';

for (const key of ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL', 'GROQ_API_KEY', 'GROQ_MODEL']) {
  if (!process.env[key]) throw new Error(`Missing ${key} in server/.env`);
}

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), auth);
app.use('/api/v1/tutor', tutor);

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(process.env.PORT || 5000, () => console.log('Trainer API is running'));
