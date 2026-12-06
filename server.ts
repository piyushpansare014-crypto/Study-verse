import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '4mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

app.post('/api/ai/chat', async (req, res) => {
  const startTime = Date.now();
  try {
    const {
      messages,
      studyContext,
      responseStyle = 'balanced',
    } = req.body as {
      messages?: IncomingMessage[];
      studyContext?: string;
      responseStyle?: 'concise' | 'balanced' | 'socratic';
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please provide at least one message.' });
      return;
    }

    const styleGuidance =
      responseStyle === 'concise'
        ? 'Keep answers short, scannable, and direct (under 140 words unless code or equations are asked for).'
        : responseStyle === 'socratic'
          ? 'Guide the student step-by-step with clear hints and check-in questions so they build mastery.'
          : 'Give clear, well-structured explanations with bulleted key takeaways when helpful, and include clean fenced code blocks (with language tag) for coding or math simulation questions.';

    const systemInstruction = [
      'You are the STUDYVERSE AI Study Assistant, a supportive and sharp university tutor helping a student with coursework, exam preparation, note summarization, quizzes, and study scheduling.',
      styleGuidance,
      'Format structured takeaways under a "Key Takeaways:" heading using markdown bullets when summarizing or explaining concepts.',
      studyContext ? `Current student context:\n${studyContext}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const contents = messages.slice(-16).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(m.text).slice(0, 12000) }],
    }));

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const text = response.text?.trim();
    if (!text) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }

    const elapsedSeconds = ((Date.now() - startTime) / 1000).toFixed(1);
    res.json({ text, elapsedSeconds });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    const status = message.includes('GEMINI_API_KEY')
      ? 500
      : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
        ? 429
        : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
          ? 403
          : 500;
    console.error('[AI Chat Error]', message);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STUDYVERSE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
