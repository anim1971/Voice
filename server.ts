import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildSpeechStylePrompt,
  selectGeminiTtsModel,
  validateTtsRequest,
  type StudioMode,
} from './src/utils/ttsHelpers.ts';
import type { LanguageCode, StylePresetId } from './src/data/voices.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Module-scope Gemini TTS client configured with v1beta (required for speechMetadata & speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface TtsRequestBody {
  mode?: StudioMode;
  text?: string;
  voiceName?: string;
  hostAVoice?: string;
  hostBVoice?: string;
  hostAName?: string;
  hostBName?: string;
  languageCode?: LanguageCode;
  styleId?: StylePresetId;
  speed?: number;
  pitch?: number;
  customDirection?: string;
  hostADirection?: string;
  hostBDirection?: string;
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const anyErr = err as { status?: number; message?: string; error?: { message?: string; code?: number } };
    const status = anyErr.status || anyErr.error?.code || 500;
    const rawMsg = anyErr.message || anyErr.error?.message || 'Gemini TTS generation failed.';

    if (status === 400 && rawMsg.toLowerCase().includes('api key')) {
      return {
        status: 400,
        message: 'Gemini API key is invalid or missing. Check Settings > Secrets.',
      };
    }
    if (status === 403) {
      return {
        status: 403,
        message: 'Permission denied by Gemini API. Verify your API key in Settings > Secrets.',
      };
    }
    if (status === 429) {
      return {
        status: 429,
        message: 'Gemini TTS rate limit reached. Please wait a moment and try again.',
      };
    }
    return {
      status: status >= 400 && status < 600 ? status : 500,
      message: rawMsg,
    };
  }
  return { status: 500, message: 'Unexpected server error while generating speech.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(400).json({
        error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to generate Gemini TTS audio.',
      });
      return;
    }

    const body = (req.body || {}) as TtsRequestBody;
    const mode: StudioMode = body.mode === 'dialogue' ? 'dialogue' : 'single';
    const selectedModel = selectGeminiTtsModel(mode);

    const voiceName = body.voiceName || 'Charon';
    const hostAVoice = body.hostAVoice || 'Charon';
    const hostBVoice = body.hostBVoice || 'Puck';
    const hostAName = (body.hostAName || 'Host A').trim() || 'Host A';
    const hostBName = (body.hostBName || 'Host B').trim() || 'Host B';
    const languageCode: LanguageCode = body.languageCode || 'bn-BD';
    const styleId: StylePresetId = body.styleId || 'documentary';
    const speed = typeof body.speed === 'number' ? body.speed : 1.0;
    const pitch = typeof body.pitch === 'number' ? body.pitch : 0;
    const text = typeof body.text === 'string' ? body.text : '';

    const validation = validateTtsRequest({
      mode,
      text,
      voiceName,
      hostAVoice,
      hostBVoice,
      hostAName,
      hostBName,
    });

    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      let response;

      if (mode === 'single') {
        const stylePrompt = buildSpeechStylePrompt({
          languageCode,
          styleId,
          speed,
          pitch,
          customDirection: body.customDirection,
        });

        response = await ttsAi.models.generateContent({
          model: selectedModel,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: text.trim(),
                  speechMetadata: {
                    style: stylePrompt,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });
      } else {
        const turns = validation.turns || [];
        const baseStyleHostA = buildSpeechStylePrompt({
          languageCode,
          styleId,
          speed,
          pitch,
          customDirection: body.hostADirection || body.customDirection,
        });
        const baseStyleHostB = buildSpeechStylePrompt({
          languageCode,
          styleId,
          speed,
          pitch,
          customDirection: body.hostBDirection || body.customDirection,
        });

        const parts = turns.map((turn) => ({
          text: `${turn.speakerLabel}: ${turn.text}`,
          speechMetadata: {
            speaker: turn.speakerLabel,
            style: turn.speakerKey === 'hostA' ? baseStyleHostA : baseStyleHostB,
          },
        }));

        response = await ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [
            {
              role: 'user',
              parts,
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  {
                    speaker: hostAName,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: hostAVoice },
                    },
                  },
                  {
                    speaker: hostBName,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: hostBVoice },
                    },
                  },
                ],
              },
            },
          },
        });
      }

      const part = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        res.status(502).json({
          error: 'Gemini TTS completed without returning audio data. Try simplifying the script or switching voices.',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType,
        modelUsed: selectedModel,
      });
    } catch (err) {
      const mapped = extractGeminiError(err);
      console.error('[api/tts] Error:', err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const distPath = path.resolve(__dirname, 'dist');
  const isDevLifecycle = process.env.npm_lifecycle_event === 'dev';
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    (!isDevLifecycle && fs.existsSync(distPath));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.status(503).send('Production build missing (dist/index.html not found).');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kantho Studio listening on http://localhost:${PORT}`);
  });
}

startServer();
