import { GoogleGenAI } from '@google/genai';

try {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const reply = await ai.interactions.create({ model: process.env.GEMINI_MODEL, input: 'Say hello', store: false });
  console.log('Gemini works:', reply.output_text);
} catch (err) {
  console.log('Gemini failed:', err.message);
}
