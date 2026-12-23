import Groq from 'groq-sdk';

try {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const reply = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,
    messages: [{ role: 'user', content: 'Say hello' }],
  });
  console.log('Groq works:', reply.choices[0].message.content);
} catch (err) {
  console.log('Groq failed:', err.message);
}
