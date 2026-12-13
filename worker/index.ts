/**
 * Cloudflare Worker: serves the built React app (./dist) and the /api/* routes
 * that server.ts provides in local development.
 *
 * Secrets (set in Cloudflare → Worker → Settings → Variables and Secrets):
 *   GROQ_API_KEY    – required
 *   GEMINI_API_KEY  – optional fallback
 */

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GROQ_API_KEY?: string;
  GEMINI_API_KEY?: string;
}

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_QUESTION_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
const GROQ_UPDATES_MODEL = 'openai/gpt-oss-20b';
const GEMINI_MODEL = 'gemini-3.1-flash-lite';

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

async function groqChat(env: Env, model: string, messages: { role: string; content: string }[], jsonMode = false) {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, ...(jsonMode ? { response_format: { type: 'json_object' } } : {}) }),
  });
  if (!res.ok) throw new HttpError(res.status, `Groq ${model} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data: any = await res.json();
  return (data.choices?.[0]?.message?.content ?? '').trim() as string;
}

async function geminiGenerate(env: Env, prompt: string, jsonMode = false) {
  if (!env.GEMINI_API_KEY) throw new HttpError(500, 'GEMINI_API_KEY is missing');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        ...(jsonMode ? { generationConfig: { responseMimeType: 'application/json' } } : {}),
      }),
    },
  );
  if (!res.ok) throw new HttpError(res.status, `Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data: any = await res.json();
  return (data.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? '').trim() as string;
}

function parseQuestions(text: string) {
  const clean = text.replace(/```json\n?|```/g, '').trim();
  const data = JSON.parse(clean);
  let questions = data.questions ?? data;
  if (!Array.isArray(questions) && questions && typeof questions === 'object') {
    const key = Object.keys(questions).find(k => Array.isArray(questions[k]));
    if (key) questions = questions[key];
  }
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Empty questions list');
  return questions;
}

async function handleUpdates(request: Request, env: Env) {
  const { certificationName } = (await request.json()) as { certificationName: string };
  const prompt = `What are the latest updates, key focus areas, or exam changes regarding the ${certificationName} certification exam? Provide a brief, 2-3 sentence summary.`;

  if (env.GROQ_API_KEY) {
    try {
      const text = await groqChat(env, GROQ_UPDATES_MODEL, [
        { role: 'system', content: 'You are a professional certification advisor. Provide concise, accurate summaries of certification exam domains and recent syllabus updates.' },
        { role: 'user', content: prompt },
      ]);
      if (text) return json({ text });
    } catch (err) {
      console.warn('Groq updates failed:', (err as Error).message);
    }
  }
  try {
    const text = await geminiGenerate(env, prompt);
    return json({ text: text || 'No recent exam changes reported.' });
  } catch (err) {
    console.error('Updates failed:', (err as Error).message);
    return json({ error: 'Failed to fetch exam updates.' }, 500);
  }
}

async function handleQuestions(request: Request, env: Env) {
  const { certificationName, count, start, exclude = [] } = (await request.json()) as {
    certificationName: string; count: number; start: number; exclude?: string[];
  };

  const excludeInstruction = exclude.length > 0
    ? `CRITICAL: Do NOT duplicate, repeat, or generate highly similar questions to these already generated questions:
${exclude.slice(-25).map(q => `- ${q}`).join('\n')}

Please cover completely different topics, scenarios, or domains of the certification to ensure variety and complete coverage.`
    : '';

  const userPrompt = `Generate ${count} professional multiple-choice questions for the ${certificationName} certification exam (Questions ${start} to ${start + count - 1}).
Focus on core domains, technical accuracy, and professional difficulty.
${excludeInstruction}
Return ONLY a valid JSON object with a "questions" key containing an array of objects with this exact structure:
{
  "questions": [
    { "id": "q-${start}-1", "text": "The question text", "options": ["Option A", "Option B", "Option C", "Option D"], "correctAnswer": 0, "explanation": "Detailed explanation" }
  ]
}`;

  if (env.GROQ_API_KEY) {
    for (const model of GROQ_QUESTION_MODELS) {
      try {
        const text = await groqChat(env, model, [
          { role: 'system', content: 'You are a professional certification exam developer. Generate high-quality, challenging multiple-choice questions in JSON format. Always return valid JSON matching the requested schema.' },
          { role: 'user', content: userPrompt },
        ], true);
        return json(parseQuestions(text));
      } catch (err) {
        console.warn(`Groq ${model} failed:`, (err as Error).message);
        if (err instanceof HttpError && err.status === 401) break;
      }
    }
  }

  try {
    const text = await geminiGenerate(env, userPrompt, true);
    return json(parseQuestions(text));
  } catch (err) {
    console.error('Question generation failed:', (err as Error).message);
    return json({ error: (err as Error).message || 'Failed to generate questions.', code: 'INTERNAL_ERROR' }, 500);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/health') return json({ status: 'ok', timestamp: new Date().toISOString() });
        if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
        if (pathname === '/api/updates') return await handleUpdates(request, env);
        if (pathname === '/api/questions') return await handleQuestions(request, env);
        return json({ error: 'Not found' }, 404);
      } catch (err) {
        return json({ error: (err as Error).message || 'Bad request' }, 400);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
