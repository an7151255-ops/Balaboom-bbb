import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { AUDIO_MANIFEST, AUDIO_MANIFEST_MAP, type AudioManifestEntry } from './src/data/audioManifest.ts';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SAFE_KEY_REGEX = /^[a-z0-9_]{2,64}$/;
const PUBLIC_AUDIO_DIR = path.resolve(__dirname, 'public', 'audio');
const AUDIO_CACHE_DIR = path.resolve(__dirname, 'audio-cache');
const FFMPEG_BIN = '/usr/bin/ffmpeg';

let cachedClient: GoogleGenAI | null = null;
const inflightGenerations = new Map<string, Promise<{ buffer: Buffer; mimeType: string }>>();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

function resolveInside(baseDir: string, fileName: string): string | null {
  const safeBase = path.resolve(baseDir);
  const resolved = path.resolve(safeBase, fileName);
  if (!resolved.startsWith(safeBase + path.sep)) return null;
  return resolved;
}

function validateManifestEntry(rawKey: unknown): AudioManifestEntry | null {
  if (typeof rawKey !== 'string') return null;
  if (!SAFE_KEY_REGEX.test(rawKey)) return null;
  return AUDIO_MANIFEST_MAP[rawKey] ?? null;
}

async function findExistingAudioFile(entry: AudioManifestEntry): Promise<{ filePath: string; mimeType: string } | null> {
  const publicCandidate = resolveInside(PUBLIC_AUDIO_DIR, entry.fileName);
  if (publicCandidate && fs.existsSync(publicCandidate)) {
    return { filePath: publicCandidate, mimeType: 'audio/mpeg' };
  }

  const cachedMp3 = resolveInside(AUDIO_CACHE_DIR, `${entry.key}.mp3`);
  if (cachedMp3 && fs.existsSync(cachedMp3)) {
    return { filePath: cachedMp3, mimeType: 'audio/mpeg' };
  }

  const cachedWav = resolveInside(AUDIO_CACHE_DIR, `${entry.key}.wav`);
  if (cachedWav && fs.existsSync(cachedWav)) {
    return { filePath: cachedWav, mimeType: 'audio/wav' };
  }

  return null;
}

const TTS_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
  'gemini-2.5-flash-preview-tts',
] as const;

const modelCooldownUntil = new Map<string, number>();

async function synthesizeAndCacheEntry(
  entry: AudioManifestEntry,
  forceRefresh = false
): Promise<{ buffer: Buffer; mimeType: string; modelUsed?: string }> {
  if (!forceRefresh) {
    const existing = await findExistingAudioFile(entry);
    if (existing) {
      const buffer = await fsp.readFile(existing.filePath);
      return { buffer, mimeType: existing.mimeType };
    }
  }

  const pending = !forceRefresh ? inflightGenerations.get(entry.key) : undefined;
  if (pending) return pending;

  const task = (async () => {
    const ai = getGeminiClient();
    if (!ai) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    await fsp.mkdir(AUDIO_CACHE_DIR, { recursive: true });

    const now = Date.now();
    let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
    let lastError: unknown = null;
    let modelUsed: string | undefined;

    for (const modelName of TTS_MODELS) {
      const cooldownUntil = modelCooldownUntil.get(modelName) ?? 0;
      if (cooldownUntil > now) continue;

      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: entry.textKk,
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: entry.voiceName === 'Leda' ? 'Zephyr' : entry.voiceName,
                },
              },
            },
          },
        });
        modelUsed = modelName;
        break;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          const isDaily = msg.includes('PerDay');
          modelCooldownUntil.set(modelName, Date.now() + (isDaily ? 15 * 60 * 1000 : 25 * 1000));
          continue;
        }
        if (msg.includes('404') || msg.includes('NOT_FOUND')) {
          modelCooldownUntil.set(modelName, Date.now() + 60 * 60 * 1000);
          continue;
        }
        throw err;
      }
    }

    if (!response) {
      throw lastError instanceof Error ? lastError : new Error('ALL_TTS_MODELS_UNAVAILABLE');
    }

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;
    if (!base64Audio) {
      throw new Error('EMPTY_TTS_RESPONSE');
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    const wavPath = resolveInside(AUDIO_CACHE_DIR, `${entry.key}.wav`);
    const mp3Path = resolveInside(AUDIO_CACHE_DIR, `${entry.key}.mp3`);

    if (!wavPath || !mp3Path) {
      throw new Error('INVALID_CACHE_PATH');
    }

    await fsp.writeFile(wavPath, wavBuffer);

    // Transcode WAV -> MP3 when ffmpeg is available so genuine MP3 files are cached & served
    if (fs.existsSync(FFMPEG_BIN)) {
      try {
        await execFileAsync(
          FFMPEG_BIN,
          ['-y', '-i', wavPath, '-codec:a', 'libmp3lame', '-qscale:a', '4', mp3Path],
          { timeout: 15000 }
        );
        if (fs.existsSync(mp3Path)) {
          await fsp.unlink(wavPath).catch(() => {});
          const mp3Buffer = await fsp.readFile(mp3Path);
          return { buffer: mp3Buffer, mimeType: 'audio/mpeg' };
        }
      } catch {
        // Fallback to cached WAV if ffmpeg transcode fails
      }
    }

    return { buffer: wavBuffer, mimeType: inlineData?.mimeType || 'audio/wav' };
  })();

  inflightGenerations.set(entry.key, task);
  try {
    return await task;
  } finally {
    inflightGenerations.delete(entry.key);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/audio/status', async (_req: Request, res: Response) => {
    const publicAudioKeys: string[] = [];
    const cachedKeys: string[] = [];

    for (const entry of AUDIO_MANIFEST) {
      const pubPath = resolveInside(PUBLIC_AUDIO_DIR, entry.fileName);
      if (pubPath && fs.existsSync(pubPath)) {
        publicAudioKeys.push(entry.key);
        continue;
      }
      const mp3Path = resolveInside(AUDIO_CACHE_DIR, `${entry.key}.mp3`);
      const wavPath = resolveInside(AUDIO_CACHE_DIR, `${entry.key}.wav`);
      if ((mp3Path && fs.existsSync(mp3Path)) || (wavPath && fs.existsSync(wavPath))) {
        cachedKeys.push(entry.key);
      }
    }

    res.json({
      geminiTtsAvailable: Boolean(getGeminiClient()),
      totalManifestEntries: AUDIO_MANIFEST.length,
      publicAudioKeys,
      cachedKeys,
    });
  });

  app.get('/api/audio/file/:key', async (req: Request, res: Response) => {
    const entry = validateManifestEntry(req.params.key);
    if (!entry) {
      res.status(404).json({ error: 'AUDIO_KEY_NOT_FOUND' });
      return;
    }

    const existing = await findExistingAudioFile(entry);
    if (!existing) {
      res.status(404).json({ error: 'AUDIO_FILE_NOT_FOUND' });
      return;
    }

    res.setHeader('Content-Type', existing.mimeType);
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.sendFile(existing.filePath);
  });

  app.post('/api/audio/tts', async (req: Request, res: Response) => {
    const entry = validateManifestEntry(req.body?.key);
    if (!entry) {
      res.status(400).json({ error: 'INVALID_AUDIO_KEY' });
      return;
    }

    try {
      const result = await synthesizeAndCacheEntry(entry);
      res.setHeader('Content-Type', result.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(result.buffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TTS_SYNTHESIS_FAILED';
      if (msg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        res.status(503).json({
          error: 'GEMINI_API_KEY_NOT_CONFIGURED',
          message: 'GEMINI_API_KEY серверде орнатылмаған.',
        });
        return;
      }
      res.status(502).json({ error: 'TTS_SYNTHESIS_FAILED', message: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BALABOOM server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BALABOOM server:', err);
  process.exit(1);
});
