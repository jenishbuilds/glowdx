import express from 'express';
import multer from 'multer';
import cors from 'cors';
import sharp from 'sharp';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(
  cors({
    origin: 'https://jenishbuilds.github.io',
    credentials: true,
  })
);
app.use(express.json());

const openrouter = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:5173',
    'X-OpenRouter-Title': 'GlowDx',
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only JPG, PNG, WEBP allowed'), ok);
  },
});

const SYSTEM_PROMPT = `You are a clinical dermatology image analysis AI for "GlowDx".
Analyze the uploaded facial photo carefully based ONLY on visible skin signs.
DO NOT output generic repeated answers — adapt every field to THIS specific photo.

Return ONLY valid JSON with this exact schema:
{
  "skin_type": "Oily | Dry | Combination | Normal | Sensitive",
  "skin_score": 0-100 integer (calculated from actual clarity: 85-95 for very clear, 70-84 mild concerns, 50-69 moderate acne/redness/texture, 35-49 heavy congestion or irritation),
  "concerns": [
    { "name": "specific visible concern", "severity": 1-5 integer, "confidence": 0.0-1.0 }
  ],
  "summary": "2-4 specific sentences describing what is visibly present on THIS photo (zones, redness, texture, pores, marks).",
  "morning_routine": ["3-4 specific AM steps tailored to this photo"],
  "evening_routine": ["3-4 specific PM steps, DIFFERENT from morning, tailored to this photo"],
  "recommendations": ["3-5 concise guardrails / next steps for this photo"]
}

Rules:
- Be specific to the photo. Vary skin_score, concerns, and routines based on severity.
- severity: 1 (barely visible) to 5 (severe).
- Provide 3 to 5 concerns.
- Morning routine must focus on cleansing, hydration/barrier, protection (SPF).
- Evening routine must focus on makeup/SPF removal, targeted treatment, repair — NEVER duplicate the morning steps verbatim.
- NEVER give a medical diagnosis; use cosmetic/skincare guidance only.
- If no clear face is visible, return {"error":"no_face"}.
- Return pure JSON only, no markdown.`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function callVision(model, base64) {
  return openrouter.chat.completions.create({
    model,
    response_format: { type: 'json_object' },
    max_tokens: 950,
    temperature: 0.4,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Analyze this specific facial photo. Calculate an accurate skin_score and distinct morning vs evening routines based on the visible skin.',
          },
          {
            type: 'image_url',
            image_url: { url: `data:image/jpeg;base64,${base64}` },
          },
        ],
      },
    ],
  });
}

// Safely extract JSON even if model wraps it or adds stray text
function parseSafeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Invalid JSON from model');
  }
}

// Normalize AI output so every field is valid, dynamic, and AM/PM are distinct
function normalizeAnalysis(raw) {
  const out = { ...raw };

  // 1) Fallback skin_type
  const validSkinTypes = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive'];
  out.skin_type = validSkinTypes.includes(out.skin_type)
    ? out.skin_type
    : 'Combination';

  // 2) Fallback summary
  if (!out.summary || typeof out.summary !== 'string') {
    out.summary =
      'Visible skin findings include mild texture and tone variation. Follow a gentle cleansing, hydrating, and sun-protection routine tailored to your observed skin type.';
  }

  // 3) Normalize concerns
  const concerns = Array.isArray(out.concerns) ? out.concerns : [];
  out.concerns = concerns.map((c) => ({
    name: c?.name || 'Skin concern',
    severity: Math.max(1, Math.min(5, Number(c?.severity) || 2)),
    confidence: Math.max(0.1, Math.min(1, Number(c?.confidence) || 0.75)),
  }));

  // 4) Ensure skin_score is real & dynamic
  if (typeof out.skin_score !== 'number' || isNaN(out.skin_score)) {
    if (out.concerns.length) {
      const avgSeverity =
        out.concerns.reduce((sum, c) => sum + c.severity, 0) /
        out.concerns.length;
      out.skin_score = Math.max(35, Math.min(95, Math.round(100 - avgSeverity * 14)));
    } else {
      out.skin_score = 80;
    }
  } else {
    out.skin_score = Math.max(0, Math.min(100, Math.round(out.skin_score)));
  }

  // 5) Normalize recommendations
  const recs = Array.isArray(out.recommendations)
    ? out.recommendations.filter(Boolean)
    : [];
  out.recommendations = recs;

  // 6) Ensure morning & evening routines exist and are distinct
  const hasAm = Array.isArray(out.morning_routine) && out.morning_routine.length > 0;
  const hasPm = Array.isArray(out.evening_routine) && out.evening_routine.length > 0;

  if (!hasAm) {
    out.morning_routine = [
      'Cleanse gently with lukewarm water or a mild non-stripping cleanser.',
      'Apply a hydrating serum (e.g., Niacinamide) to calm skin and support barrier.',
      'Apply lightweight non-comedogenic moisturizer.',
      'Finish with broad-spectrum SPF 30–50 every morning.',
    ];
  }

  if (!hasPm) {
    out.evening_routine = [
      'Double-cleanse gently to remove sunscreen, oil, and impurities.',
      'Apply targeted treatment (e.g., Salicylic Acid or spot treatment) only on concern areas.',
      'Layer a barrier-repair moisturizer on slightly damp skin.',
      'Avoid harsh scrubs and picking active blemishes.',
    ];
  }

  const sameRoutine =
    JSON.stringify(out.morning_routine) === JSON.stringify(out.evening_routine);
  if (sameRoutine) {
    out.evening_routine = [
      'Double-cleanse gently to remove sunscreen, oil, and impurities.',
      'Apply targeted evening treatment (e.g., Salicylic Acid or spot treatment) on concern areas.',
      'Layer a barrier-repair moisturizer on slightly damp skin.',
      'Avoid harsh scrubs and picking active blemishes.',
    ];
  }

  // 7) Fallback recommendations
  if (out.recommendations.length === 0) {
    out.recommendations = [
      'Introduce active ingredients one at a time to track tolerance.',
      'Change pillowcases regularly and avoid touching blemishes.',
      'Consult a dermatologist if symptoms persist or worsen.',
    ];
  }

  return out;
}

app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    const compressed = await sharp(req.file.buffer)
      .resize({ width: 1024, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    const base64 = compressed.toString('base64');

    // Try openrouter/free first, then explicit free vision models
    const models = [
      'openrouter/free',
      'google/gemma-4-31b-it:free',
      'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    ];

    for (const model of models) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const completion = await callVision(model, base64);
          const content = completion.choices[0]?.message?.content || '{}';
          const parsed = parseSafeJson(content);

          if (parsed.error === 'no_face') {
            return res
              .status(422)
              .json({ error: 'No face detected. Please upload a clear facial photo.' });
          }

          const analysis = normalizeAnalysis(parsed);
          console.log(
            `✅ [${model}] skin_score=${analysis.skin_score}, concerns=${analysis.concerns.length}`
          );
          return res.json({ success: true, analysis });
        } catch (err) {
          const msg = err?.message || '';
          console.error(`[${model}] try ${attempt}: ${msg}`);
          const isBusy =
            err?.status === 429 ||
            err?.status === 503 ||
            err?.status === 404 ||
            msg.includes('Provider returned error') ||
            msg.includes('model_not_found');
          if (!isBusy) break;
          await wait(attempt * 2000);
        }
      }
    }

    res.status(503).json({
      error: 'Free AI servers are busy right now. Please try again in 30 seconds.',
    });
  } catch (err) {
    console.error('Unexpected error:', err?.message || err);
    res.status(500).json({ error: 'Analysis failed.' });
  }
});

app.get('/api/health', (_, res) =>
  res.json({
    ok: true,
    service: 'GlowDx backend',
    hasOpenRouterKey: !!process.env.OPENROUTER_API_KEY,
  })
);

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ GlowDx backend on http://localhost:${PORT}`);
});