import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import {
  resolveSafeOutputPath,
  type VoiceLangTarget,
  type VoiceScriptLine,
} from './generate-voicestudio-audio';

export interface GeminiGenOptions {
  model: string;
  voice: string;
  lang: VoiceLangTarget;
  delayMs: number;
  only?: string;
  force: boolean;
  dryRun: boolean;
  designVoice: boolean;
  designPrompt?: string;
  ffmpegPath?: string;
}

export const DEFAULT_CUTE_VOICE_DESIGN =
  'A super cute, bright, high-pitched, bubbly animated cartoon mascot voice with playful bouncy intonation, sparkling cheerful energy, warm smiles, and crisp storybook clarity.';

export function parseGeminiArgs(argv: string[]): GeminiGenOptions {
  const opts: GeminiGenOptions = {
    model: process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts',
    voice: process.env.GEMINI_TTS_VOICE || 'Leda',
    lang: 'all',
    delayMs: 4200,
    only: undefined,
    force: false,
    dryRun: false,
    designVoice: false,
    designPrompt: undefined,
    ffmpegPath: process.env.VOICESTUDIO_FFMPEG || undefined,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--model' && argv[i + 1]) {
      opts.model = argv[++i];
    } else if (arg === '--voice' && argv[i + 1]) {
      opts.voice = argv[++i];
    } else if (arg === '--lang' && argv[i + 1]) {
      const candidate = argv[++i];
      if (candidate === 'en' || candidate === 'id' || candidate === 'all') {
        opts.lang = candidate;
      }
    } else if (arg === '--delay-ms' && argv[i + 1]) {
      const parsed = Number(argv[++i]);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 60000) {
        opts.delayMs = parsed;
      }
    } else if (arg === '--ffmpeg' && argv[i + 1]) {
      opts.ffmpegPath = argv[++i];
    } else if (arg === '--only' && argv[i + 1]) {
      opts.only = argv[++i];
    } else if (arg === '--design-voice') {
      opts.designVoice = true;
    } else if (arg === '--design-prompt' && argv[i + 1]) {
      opts.designPrompt = argv[++i];
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    }
  }

  return opts;
}

export function buildVoiceDesignPayload(
  model: string,
  description = DEFAULT_CUTE_VOICE_DESIGN,
  languageCode = 'id-ID'
) {
  return {
    store: true,
    voice: {
      model,
      type: 'prompted',
      display_name: 'Kinffun Cute Mascot',
      gender: 'female',
      language_code: languageCode,
      prompted: {
        input: description,
      },
    },
  };
}

export function buildGeminiInteractionPayload(
  line: VoiceScriptLine,
  cfg: Pick<GeminiGenOptions, 'model' | 'voice'>
) {
  const isIndonesian = line.outputFile.replace(/\\/g, '/').includes('/id/');
  const style = isIndonesian
    ? 'super imut, ceria, riang, penuh senyum, dan playful seperti maskot kartun ramah pembawa acara cerita'
    : 'super cute, bubbly, joyful, warm, smiling, and playful like a friendly animated cartoon mascot';

  return {
    model: cfg.model,
    store: false,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text: line.text,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          voice: cfg.voice,
          language: isIndonesian ? 'id-ID' : 'en-GB',
        },
      ],
    },
  };
}

export function extractAudioFromInteraction(body: unknown): { data: Buffer; mimeType: string } {
  const b = body as {
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; data?: string; mime_type?: string }>;
    }>;
  };
  const steps = b?.steps ?? [];
  for (let s = steps.length - 1; s >= 0; s--) {
    const step = steps[s];
    if (step?.type !== 'model_output') continue;
    const parts = step.content ?? [];
    for (let p = parts.length - 1; p >= 0; p--) {
      const part = parts[p];
      if (part?.type === 'audio' && typeof part.data === 'string' && part.data.length > 0) {
        return {
          data: Buffer.from(part.data, 'base64'),
          mimeType: part.mime_type || 'audio/wav',
        };
      }
    }
  }
  throw new Error('Gemini Interactions response did not contain model_output audio data.');
}

function readApiKey(projectRoot: string): string | undefined {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }
  const envLocalPath = resolve(projectRoot, '.env.local');
  if (!existsSync(envLocalPath)) return undefined;
  const raw = readFileSync(envLocalPath, 'utf8').replace(/^\uFEFF/, '');
  for (const row of raw.split(/\r?\n/)) {
    const trimmed = row.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (k === 'GEMINI_API_KEY' && v) return v;
  }
  return undefined;
}

function resolveFfmpeg(explicitPath?: string): string {
  if (explicitPath && existsSync(explicitPath)) return explicitPath;
  const voiceStudioFfmpeg = join(
    homedir(),
    'AppData',
    'Roaming',
    'OmniVoice',
    'media_tools',
    'ffbin-df95abcb0ce6',
    'win32',
    'ffmpeg.exe'
  );
  if (existsSync(voiceStudioFfmpeg)) return voiceStudioFfmpeg;
  return 'ffmpeg';
}

function encodeAudioToMp3(
  audioBuf: Buffer,
  mimeType: string,
  outPath: string,
  ffmpegBin: string
): void {
  const isRawPcm = mimeType.toLowerCase().includes('l16') || mimeType.toLowerCase().includes('pcm');
  const tmpPath = `${outPath}.tmp.${isRawPcm ? 'pcm' : 'wav'}`;
  writeFileSync(tmpPath, audioBuf);
  try {
    const inputArgs = isRawPcm
      ? ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', tmpPath]
      : ['-i', tmpPath];
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-loglevel',
        'error',
        ...inputArgs,
        '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03',
        '-b:a',
        '128k',
        outPath,
      ],
      { stdio: 'pipe' }
    );
  } finally {
    if (existsSync(tmpPath)) unlinkSync(tmpPath);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function getScriptFiles(projectRoot: string, lang: VoiceLangTarget): string[] {
  if (lang === 'all') {
    return [
      resolve(projectRoot, 'audio/voice-script.json'),
      resolve(projectRoot, 'audio/voice-script-id.json'),
    ];
  }
  return [
    resolve(
      projectRoot,
      lang === 'id' ? 'audio/voice-script-id.json' : 'audio/voice-script.json'
    ),
  ];
}

async function runVoiceDesign(
  apiKey: string,
  opts: GeminiGenOptions,
  projectRoot: string
): Promise<void> {
  const langCode = opts.lang === 'en' ? 'en-GB' : 'id-ID';
  const payload = buildVoiceDesignPayload(
    opts.model,
    opts.designPrompt || DEFAULT_CUTE_VOICE_DESIGN,
    langCode
  );
  console.log(`Designing custom cute voice via ${opts.model} (${langCode})...`);
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    console.error(`Voice design failed: HTTP ${res.status} ${errText.slice(0, 260)}`);
    process.exit(1);
  }
  const created = (await res.json()) as {
    id?: string;
    sample_audio?: { data?: string };
  };
  console.log(`Created voice ID: ${created.id}`);
  if (created.sample_audio?.data) {
    const previewPath = resolve(projectRoot, 'dist/voice-lab/gemini-designed-voice.wav');
    mkdirSync(dirname(previewPath), { recursive: true });
    writeFileSync(previewPath, Buffer.from(created.sample_audio.data, 'base64'));
    console.log(`Saved voice preview: ${previewPath}`);
  }
}

async function runCli(): Promise<void> {
  const opts = parseGeminiArgs(process.argv.slice(2));
  const projectRoot = process.cwd();
  const apiKey = readApiKey(projectRoot);
  if (!opts.dryRun && !apiKey) {
    console.error(
      'Missing GEMINI_API_KEY. Add GEMINI_API_KEY=... to .env.local (gitignored) or set $env:GEMINI_API_KEY.'
    );
    process.exit(1);
  }

  if (opts.designVoice) {
    if (opts.dryRun) {
      console.log(JSON.stringify(buildVoiceDesignPayload(opts.model, opts.designPrompt), null, 2));
      return;
    }
    await runVoiceDesign(apiKey!, opts, projectRoot);
    return;
  }

  const scriptPaths = getScriptFiles(projectRoot, opts.lang);
  const allLines: VoiceScriptLine[] = [];
  for (const sp of scriptPaths) {
    if (!existsSync(sp)) {
      console.error(`Missing ${sp}. Run \`npm run export:voice\` first.`);
      process.exit(1);
    }
    allLines.push(...(JSON.parse(readFileSync(sp, 'utf8')) as VoiceScriptLine[]));
  }

  const lines = opts.only
    ? allLines.filter((l) => l.key.startsWith(opts.only!))
    : allLines;

  const ffmpegBin = resolveFfmpeg(opts.ffmpegPath);
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';

  console.log(
    `Gemini 3.8 TTS Interactions target: model=${opts.model} | voice=${opts.voice} | lang=${opts.lang} | lines=${lines.length} | delay=${opts.delayMs}ms`
  );

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const outPath = resolveSafeOutputPath(projectRoot, line.outputFile);

    if (!opts.force && existsSync(outPath)) {
      skipped++;
      continue;
    }

    if (opts.dryRun) {
      console.log(`[dry-run] ${line.key} -> ${line.outputFile}`);
      generated++;
      continue;
    }

    mkdirSync(dirname(outPath), { recursive: true });

    let success = false;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey!,
          },
          body: JSON.stringify(buildGeminiInteractionPayload(line, opts)),
        });

        if (res.status === 429 && attempt < 4) {
          const errSnippet = (await res.text().catch(() => '')).slice(0, 140);
          const waitMs = 20000 * attempt;
          console.warn(
            `[429] ${line.key} rate-limited (attempt ${attempt}/4), waiting ${waitMs / 1000}s... ${errSnippet}`
          );
          await sleep(waitMs);
          continue;
        }

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          console.error(`[FAIL] ${line.key}: HTTP ${res.status} ${errText.slice(0, 220)}`);
          break;
        }

        const json = await res.json();
        const { data, mimeType } = extractAudioFromInteraction(json);
        encodeAudioToMp3(data, mimeType, outPath, ffmpegBin);
        const kb = (readFileSync(outPath).length / 1024).toFixed(1);
        console.log(`[OK] ${line.key} (${kb} KB)`);
        generated++;
        success = true;
        break;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const code =
          err instanceof Error && 'cause' in err && err.cause
            ? String((err.cause as { code?: string }).code ?? '')
            : '';
        if (code === 'ENOTFOUND' || code === 'EACCES') {
          console.error(`[ERROR] ${line.key}: ${msg} (${code})`);
          process.exit(1);
        }
        if (attempt < 4) {
          console.warn(`[RETRY] ${line.key}: ${msg} (waiting 10s...)`);
          await sleep(10000);
          continue;
        }
        console.error(`[ERROR] ${line.key}: ${msg}`);
        break;
      }
    }

    if (!success) failed++;
    if (opts.delayMs > 0 && idx < lines.length - 1) {
      await sleep(opts.delayMs);
    }
  }

  console.log(`Done -> generated: ${generated}, skipped: ${skipped}, failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

const isDirectEntry =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectEntry) {
  void runCli();
}
